"""Headless adapter tests. BIRDFETCH_NATIVE_TEST=1 also exercises a live desktop."""

import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import time
from types import SimpleNamespace as Obj
import unittest
from unittest.mock import patch

from desktop import native


class Geometry(unittest.TestCase):
    def test_two_scales_negative_origin_and_stacking(self):
        screens = [(-2400, 0, 1600, 900, 1.5), (0, 0, 1920, 1080, 1)]
        rects = [(1, -2100, 150, 900, 600), (2, -150, 300, 500, 300), (3, 0, 0, 20, 20)]
        self.assertEqual(native._logical(rects, screens), [
            (1, -2200, 100, 600, 400, 0),
            (2, -900, 200, 333, 200, 0),
            (2, -150, 300, 500, 300, 1),
        ])

    def test_unsupported_platform(self):
        with patch.object(sys, "platform", "unsupported"):
            adapter = native.create()
            self.assertEqual(adapter.windows(), [])
            self.assertIsNone(adapter.idle())
            adapter.close()


class Win32(unittest.TestCase):
    def setUp(self):
        self.adapter = native.Windows.__new__(native.Windows)

    def test_clock_rollover(self):
        def read(info):
            self.assertEqual(info._obj.size, 8)
            info._obj.time = 2**32 - 1500
            return True

        self.adapter.last_input = read
        self.adapter.ticks = lambda: 250
        self.assertEqual(self.adapter.idle(), 1.75)
        self.adapter.last_input = lambda info: False
        self.assertIsNone(self.adapter.idle())

    def test_skip_own_minimized_hidden_shell_and_inactive_desktop(self):
        from ctypes import wintypes as w

        def owner(hwnd, pid):
            pid._obj.value = os.getpid() if hwnd == 4 else 0
            return True

        def class_name(hwnd, buffer, _):
            buffer.value = "WorkerW" if hwnd == 5 else "Other"
            return len(buffer.value)

        def attribute(hwnd, key, value, _):
            if key == 14:
                value._obj.value = int(hwnd == 6)
            elif hwnd == 7:
                return -1
            else:
                value._obj.left, value._obj.right = 20, 200
                value._obj.top, value._obj.bottom = 40, 140
            return 0

        def bounds(hwnd, value):
            self.assertEqual(hwnd, 7)
            value._obj.top, value._obj.bottom = 30, 150
            return True

        a = self.adapter
        a.callback = lambda fn: fn
        a.rect = w.RECT
        a.enum = lambda visit, p: [visit(i, p) for i in range(1, 8)]
        a.visible = lambda hwnd: hwnd != 2
        a.iconic = lambda hwnd: hwnd == 3
        a.owner, a.class_name, a.attribute, a.bounds = owner, class_name, attribute, bounds
        self.assertEqual(a._rects(), [(1, 20, 40, 180, 100), (7, 20, 30, 180, 120)])


class X11(unittest.TestCase):
    def setUp(self):
        try:
            from Xlib import X
        except ImportError:
            self.skipTest("python-xlib is only required on Linux")

        def window(wid, properties):
            def prop(key, *_):
                if key in properties:
                    return Obj(format=32, value=properties[key])

            return Obj(
                id=wid, get_property=prop, get_geometry=lambda: Obj(width=600, height=400),
                get_attributes=lambda: Obj(map_state=X.IsViewable, override_redirect=False),
            )

        clients = {
            1: window(1, {"_NET_FRAME_EXTENTS": [4, 4, 26, 4]}),
            2: window(2, {"_NET_WM_PID": [os.getpid()]}),
            3: window(3, {"_NET_WM_DESKTOP": [1]}),
            4: window(4, {"_NET_WM_WINDOW_TYPE": ["_NET_WM_WINDOW_TYPE_DOCK"]}),
            5: window(5, {"_NET_WM_STATE": ["_NET_WM_STATE_HIDDEN"]}),
            6: window(6, {"_GTK_FRAME_EXTENTS": [8, 8, 12, 8]}),
        }
        root = window(0, {"_NET_CLIENT_LIST_STACKING": list(clients), "_NET_CURRENT_DESKTOP": [0]})
        root.translate_coords = lambda w, x, y: Obj(x=60, y=100)
        root.screensaver_query_info = lambda: Obj(idle=21400)
        self.display = Obj(
            screen=lambda: Obj(root=root), has_extension=lambda name: True,
            intern_atom=lambda name: name, create_resource_object=lambda kind, wid: clients[wid],
        )

    def test_order_extents_and_filtering(self):
        with patch.dict(os.environ, {"XDG_SESSION_TYPE": "x11", "WAYLAND_DISPLAY": ""}):
            adapter = native.X11(self.display)
        self.assertEqual(adapter._rects(), [(6, 68, 112, 584, 380), (1, 56, 74, 608, 430)])
        self.assertEqual(adapter.idle(), 21.4)

    def test_xwayland_does_not_guess_global_idle(self):
        with patch.dict(os.environ, {"XDG_SESSION_TYPE": "wayland"}):
            self.assertIsNone(native.X11(self.display).idle())


@unittest.skipUnless(os.getenv("BIRDFETCH_NATIVE_TEST") == "1", "requires an interactive desktop")
class NativeDesktop(unittest.TestCase):
    def test_follow_another_process(self):
        from PySide6.QtWidgets import QApplication, QWidget

        app = QApplication.instance() or QApplication([])
        adapter = native.create()
        self.addCleanup(adapter.close)
        self.assertEqual(adapter.backend, "windows" if sys.platform == "win32" else "x11")
        own = QWidget()
        own.show()
        self.addCleanup(own.close)
        app.processEvents()

        script = """
from pathlib import Path
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication, QWidget
app = QApplication([])
widget = QWidget()
widget.setGeometry(80, 140, 220, 160)
widget.show()
Path("id").write_text(str(int(widget.winId())))
timer = QTimer()
timer.timeout.connect(lambda: widget.move(320, 200) if Path("move").exists() else None)
timer.start(50)
QTimer.singleShot(20000, app.quit)
app.exec()
"""
        with TemporaryDirectory() as tmp:
            wid = Path(tmp, "id")
            with subprocess.Popen([sys.executable, "-c", script], cwd=tmp) as child:
                try:
                    start = None
                    deadline = time.monotonic() + 12
                    while time.monotonic() < deadline:
                        self.assertIsNone(child.poll())
                        app.processEvents()
                        ids = {r[0]: r for r in adapter.windows()}
                        self.assertNotIn(int(own.winId()), ids)
                        target = int(wid.read_text() or 0) if wid.exists() else 0
                        if target in ids:
                            x = ids[target][1]
                            if start is None:
                                start = x
                                Path(tmp, "move").touch()
                            elif abs(x - start) > 60:
                                return
                        time.sleep(0.1)
                    self.fail("Did not observe a moving window from another process")
                finally:
                    child.terminate()
