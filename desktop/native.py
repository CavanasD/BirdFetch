"""Read visible window bounds and session idle time. All points use Qt's top-left origin."""

import ctypes as ct
import os
import sys


def _logical(rects, screens):
    # Qt scales screen size, not the origin. Split spanning windows before
    # converting, including when the left monitor has a negative origin.
    result = []
    for wid, x, y, width, height in rects:
        for index, (sx, sy, sw, sh, scale) in enumerate(screens):
            left = round((x - sx) / scale)
            top = round((y - sy) / scale)
            right = round((x + width - sx) / scale)
            bottom = round((y + height - sy) / scale)
            # Only clip for visibility. Perch fractions refer to the entire
            # parent, even while a window slides past the monitor boundary.
            if min(sw, right) - max(0, left) >= 50 and min(sh, bottom) - max(0, top) >= 32:
                result.append((wid, sx + left, sy + top, right - left, bottom - top, index))
    return result


class Desktop:
    """Screen edges only, with no assumptions about user inactivity."""

    backend = "desktop"

    def _rects(self):
        return []

    def windows(self):
        rects = self._rects()
        if not rects:
            return []
        from PySide6.QtGui import QGuiApplication

        screens = [(*s.geometry().getRect(), s.devicePixelRatio()) for s in QGuiApplication.screens()]
        return _logical(rects, screens)

    def idle(self):
        return None

    def close(self):
        pass


class _LastInputInfo(ct.Structure):
    _fields_ = [("size", ct.c_uint32), ("time", ct.c_uint32)]


class Windows(Desktop):
    backend = "windows"

    def __init__(self):
        from ctypes import wintypes as w

        user = ct.WinDLL("user32")
        dwm = ct.WinDLL("dwmapi")
        kernel = ct.WinDLL("kernel32")
        self.callback = ct.WINFUNCTYPE(w.BOOL, w.HWND, w.LPARAM)
        self.rect = w.RECT

        def bind(fn, result, *args):
            # In particular, HWND is pointer-sized even though LONG is 32-bit.
            fn.argtypes = args
            fn.restype = result
            return fn

        self.enum = bind(user.EnumWindows, w.BOOL, self.callback, w.LPARAM)
        self.visible = bind(user.IsWindowVisible, w.BOOL, w.HWND)
        self.iconic = bind(user.IsIconic, w.BOOL, w.HWND)
        self.owner = bind(user.GetWindowThreadProcessId, w.DWORD, w.HWND, ct.POINTER(ct.c_uint32))
        self.class_name = bind(user.GetClassNameW, ct.c_int, w.HWND, w.LPWSTR, ct.c_int)
        self.bounds = bind(user.GetWindowRect, w.BOOL, w.HWND, w.LPRECT)
        self.attribute = bind(
            dwm.DwmGetWindowAttribute, ct.c_long, w.HWND, w.DWORD, ct.c_void_p, w.DWORD
        )
        self.ticks = bind(kernel.GetTickCount, w.DWORD)
        self.last_input = bind(user.GetLastInputInfo, w.BOOL, ct.POINTER(_LastInputInfo))

    def _rects(self):
        result = []
        pid, cloaked = ct.c_uint32(), ct.c_uint32()
        name = ct.create_unicode_buffer(256)
        rect = self.rect()

        @self.callback
        def visit(hwnd, _):
            if not self.visible(hwnd) or self.iconic(hwnd):
                return True
            if not self.owner(hwnd, ct.byref(pid)) or pid.value == os.getpid():
                return True
            if self.class_name(hwnd, name, len(name)) and name.value in (
                "Progman", "WorkerW", "Shell_TrayWnd", "Shell_SecondaryTrayWnd"
            ):
                return True
            # DWMWA_CLOAKED includes windows on inactive virtual desktops.
            if self.attribute(hwnd, 14, ct.byref(cloaked), ct.sizeof(cloaked)) == 0 and cloaked.value:
                return True
            # DWMWA_EXTENDED_FRAME_BOUNDS omits invisible resize margins.
            drawn = self.attribute(hwnd, 9, ct.byref(rect), ct.sizeof(rect)) == 0
            if drawn or self.bounds(hwnd, ct.byref(rect)):
                result.append((hwnd, rect.left, rect.top, rect.right - rect.left, rect.bottom - rect.top))
            return True

        self.enum(visit, 0)
        return result

    def idle(self):
        info = _LastInputInfo(ct.sizeof(_LastInputInfo))
        if self.last_input(ct.byref(info)):
            # Both timestamps wrap every 2**32 milliseconds.
            return ((self.ticks() - info.time) & 0xFFFFFFFF) / 1000
        return None


class X11(Desktop):
    backend = "x11"

    def __init__(self, display):
        from Xlib import X, error

        self.display = display
        self.root = display.screen().root
        self.viewable = X.IsViewable
        self.errors = (error.XError, error.ConnectionClosedError, OSError)
        self.atoms = {}
        # XWayland only sees part of the session's input.
        wayland = os.getenv("XDG_SESSION_TYPE") == "wayland" or os.getenv("WAYLAND_DISPLAY")
        self.can_idle = not wayland and display.has_extension("MIT-SCREEN-SAVER")

    def _atom(self, name):
        if name not in self.atoms:
            self.atoms[name] = self.display.intern_atom(name)
        return self.atoms[name]

    def _prop(self, window, name):
        prop = window.get_property(self._atom(name), 0, 0, 4096)
        return tuple(prop.value) if prop and prop.format == 32 else ()

    def _window(self, window, current):
        attrs = window.get_attributes()
        if attrs.map_state != self.viewable or attrs.override_redirect:
            return None
        if self._prop(window, "_NET_WM_PID") == (os.getpid(),):
            return None
        workspace = self._prop(window, "_NET_WM_DESKTOP")
        if current and workspace and workspace not in (current, (0xFFFFFFFF,)):
            return None
        types = self._prop(window, "_NET_WM_WINDOW_TYPE")
        kinds = ("NORMAL", "DIALOG", "UTILITY")
        if types and not any(self._atom("_NET_WM_WINDOW_TYPE_" + t) in types for t in kinds):
            return None
        if self._atom("_NET_WM_STATE_HIDDEN") in self._prop(window, "_NET_WM_STATE"):
            return None
        geom = window.get_geometry()
        origin = self.root.translate_coords(window, 0, 0)
        x, y, width, height = origin.x, origin.y, geom.width, geom.height
        # Decorations supplied by a WM extend *outside* the client. GTK
        # client-side shadows are *inside* the reported bounds.
        for key, sign in (("_NET_FRAME_EXTENTS", 1), ("_GTK_FRAME_EXTENTS", -1)):
            extents = self._prop(window, key)
            if len(extents) == 4:
                left, right, top, bottom = extents
                x -= sign * left
                y -= sign * top
                width += sign * (left + right)
                height += sign * (top + bottom)
        return window.id, x, y, width, height

    def _rects(self):
        try:
            current = self._prop(self.root, "_NET_CURRENT_DESKTOP")
            ids = self._prop(self.root, "_NET_CLIENT_LIST_STACKING")
            if ids:
                windows = [self.display.create_resource_object("window", wid) for wid in ids]
            else:
                windows = self.root.query_tree().children
        except self.errors:
            return []
        result = []
        # Both EWMH and QueryTree list windows from bottom to top.
        for window in reversed(windows):
            try:
                rect = self._window(window, current)
                if rect:
                    result.append(rect)
            except self.errors:
                # A client can disappear between any two property reads.
                continue
        return result

    def idle(self):
        if self.can_idle:
            try:
                return self.root.screensaver_query_info().idle / 1000
            except self.errors:
                self.can_idle = False
        return None

    def close(self):
        try:
            self.display.close()
        except self.errors:
            pass


def create():
    """Select the native adapter after QApplication has chosen a platform."""
    try:
        from PySide6.QtGui import QGuiApplication

        if not QGuiApplication.instance():
            return Desktop()
        platform = QGuiApplication.platformName()
        if sys.platform == "win32" and platform == "windows":
            return Windows()
        if sys.platform == "linux" and platform == "xcb":
            from Xlib import display, error

            try:
                return X11(display.Display())
            except (error.DisplayError, error.XauthError, error.ConnectionClosedError):
                pass
    except (ImportError, OSError):
        pass
    return Desktop()
