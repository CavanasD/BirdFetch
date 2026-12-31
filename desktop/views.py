"""Frameless Qt windows for the packed, nearest-neighbour pixel art."""
import json
import math
from functools import lru_cache
from types import SimpleNamespace

from PySide6.QtCore import Qt
from PySide6.QtGui import QBitmap, QColor, QGuiApplication, QIcon, QImage, QPainter, QPixmap
from PySide6.QtWidgets import QWidget


class Atlas:
    def __init__(self, root):
        rows = json.loads((root / 'birds.json').read_text(encoding='utf-8'))
        self.birds = {row['id']: SimpleNamespace(**row) for row in rows}
        self.data = (root / 'birds.rgba').read_bytes()
        self.neck = (root / 'neck.rgba').read_bytes()

    @lru_cache(maxsize=512)
    def image(self, index):
        # Negative indices encode neck height and direction, five per height.
        if index < 0:
            i = -1 - index
            height = 33 + i // 5
            start = (64 * i + 64 - height) * 48 * 4
            data = self.neck
        else:
            height = 32
            start = index * 48 * 32 * 4
            data = self.data
        rgba = data[start:start + height * 48 * 4]
        return QImage(rgba, 48, height, 48 * 4, QImage.Format_RGBA8888).copy()

    @lru_cache(maxsize=100)
    def icon(self, species):
        return QIcon(QPixmap.fromImage(self.image(self.birds[species].indices[0])))


class Overlay(QWidget):
    def __init__(self):
        super().__init__(None, Qt.Tool | Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint
                         | Qt.WindowDoesNotAcceptFocus | Qt.NoDropShadowWindowHint)
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.setAttribute(Qt.WA_ShowWithoutActivating)
        self.setWindowTitle('BirdFetch')

    def click_through(self, enabled):
        visible = self.isVisible()
        self.setAttribute(Qt.WA_TransparentForMouseEvents, enabled)
        self.setWindowFlag(Qt.WindowTransparentForInput, enabled)
        if visible:
            self.show()


class BirdView(Overlay):
    def __init__(self, controller, pet):
        super().__init__()
        self.ui, self.pet = controller, pet
        self.last = self.mouse = None
        self.click_through(controller.through)
        self.sync()

    def sync(self):
        pet = self.pet
        self.image = self.ui.atlas.image(pet.image)
        x, y = pet.point
        s = pet.scale
        height = self.image.height()
        self.setGeometry(round(x - 24 * s), round(y - (1 if pet.inverted else height - 1) * s),
                         round(48 * s), round(height * s))
        key = pet.image, pet.left, pet.inverted, s
        if key != self.last:
            self.last = key
            # X11 window managers can intercept transparent margins. Limit
            # both the visible shape and mouse target to the opaque pixels.
            if QGuiApplication.platformName() == 'xcb':
                mask = self.image.scaled(self.size()).createAlphaMask()
                if pet.left or pet.inverted:
                    mask = mask.mirrored(pet.left, pet.inverted)
                self.setMask(QBitmap.fromImage(mask))
            self.update()

    def paintEvent(self, event):
        with QPainter(self) as painter:
            painter.setRenderHint(QPainter.SmoothPixmapTransform, False)
            if self.pet.left:
                painter.translate(self.width(), 0)
                painter.scale(-1, 1)
            if self.pet.inverted:
                painter.translate(0, self.height())
                painter.scale(1, -1)
            painter.drawImage(self.rect(), self.image)

    def mousePressEvent(self, event):
        if event.button() == Qt.RightButton:
            self.ui.context(self.pet, event.globalPosition().toPoint())
        elif event.button() == Qt.LeftButton:
            self.mouse = event.globalPosition()

    def mouseMoveEvent(self, event):
        if self.mouse is None:
            return
        delta = event.globalPosition() - self.mouse
        if not self.pet.dragging and delta.manhattanLength() < 3:
            return
        self.pet.dragging = True
        self.mouse = event.globalPosition()
        x, y = self.pet.point
        self.pet.point = (x + delta.x(), y + delta.y())
        self.pet.image = self.pet.bird.indices[0]
        self.sync()

    def mouseReleaseEvent(self, event):
        if event.button() != Qt.LeftButton or self.mouse is None:
            return
        self.mouse = None
        if self.pet.dragging:
            self.pet.dragging = False
            self.pet.travel('nearby', immediate=self.ui.flock.paused)
            self.sync()
        elif not self.ui.flock.paused:
            self.pet.perform('stretch' if self.pet.id == 'night-heron' else 'main')

    def mouseDoubleClickEvent(self, event):
        if event.button() == Qt.LeftButton:
            self.mouse = None
            self.pet.poop()


class Splash(Overlay):
    def __init__(self, drop):
        super().__init__()
        self.click_through(True)
        self.drop, self.unit = drop, max(1, round(drop.scale))
        self.pad = self.unit * 12
        self.impact = self.pad + max(0, drop.dx)
        self.resize(math.ceil(abs(drop.dx) + 2 * self.pad), math.ceil(drop.dy + self.pad))
        self.sync()

    def sync(self):
        d = self.drop
        self.move(round(d.point[0] - self.impact), round(d.point[1] - self.height()))
        age = d.age - .2 - d.transit
        self.setWindowOpacity(min(1, max(0, 5 - age)))
        if age < d.stream + .4:
            self.update()

    def paintEvent(self, event):
        d = self.drop
        elapsed = d.age - .2
        if elapsed < 0:
            return
        white, shade = QColor('#fffffa'), QColor('#bbcfdf')
        with QPainter(self) as p:
            p.translate(self.impact, self.height())
            p.scale(self.unit, -self.unit)
            front = min(1, elapsed / d.transit)
            tail = max(0, (elapsed - d.stream) / d.transit)
            if tail <= 1:
                count = math.ceil((front - tail) * math.hypot(d.dx, d.dy) / self.unit)
                for j in range(count + 1):
                    t = tail + (front - tail) * j / max(count, 1)
                    x = round((t - 1) * d.dx / self.unit)
                    y = round((1 - t * t) * d.dy / self.unit)
                    p.fillRect(x - 1, y, 2, 2, white)
            if elapsed >= d.transit:
                p.fillRect(-4, 0, 8, 1, shade)
                p.fillRect(-3, 1, 6, 1, white)
                p.fillRect(-1, 2, 2, 1, white)
                for i in range(5):
                    t = min(1, (elapsed - d.transit) / (.19 + .03 * i))
                    x = round((1 if i % 2 else -1) * (4 + i) * t)
                    y = round(4 * t * (1 - t) * (3 + i % 3))
                    p.fillRect(x, y, 1, 1, white)
