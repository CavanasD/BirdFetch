"""Tray controls and the desktop clock shared by the Windows and Linux builds."""
import json
import time

from PySide6.QtCore import QCollator, QLocale, QSettings, QTimer, Qt, QUrl
from PySide6.QtGui import QCursor, QDesktopServices
from PySide6.QtWidgets import QApplication, QMenu, QPushButton, QSystemTrayIcon

from desktop import native
from desktop.flock import Flock
from desktop.views import Atlas, BirdView, Splash
from desktop.world import World


INITIAL = ['wagtail', 'woodcock', 'eagle-owl']


class MenuButton(QPushButton):
    def closeEvent(self, event):
        # Without a tray this is the only route back from click-through mode.
        QApplication.quit()
        event.accept()


def item(menu, title, callback, *, checked=None, enabled=True):
    action = menu.addAction(title)
    action.setEnabled(enabled)
    if checked is not None:
        action.setCheckable(True)
        action.setChecked(checked)
    action.triggered.connect(lambda: callback())
    return action


class Controller:
    def __init__(self, root, testing=False, adapter=None):
        self.atlas = Atlas(root)
        self.guide = QUrl.fromLocalFile(str((root / 'field-guide.html').resolve()))
        self.adapter = adapter or native.create()
        self.settings = None if testing else QSettings('BirdFetch', 'BirdFetch')
        prefs = {}
        if self.settings:
            try:
                data = json.loads(self.settings.value('flock', '{}'))
                if isinstance(data, dict):
                    prefs = data
            except (TypeError, ValueError):
                pass
        self.zh = prefs.get('zh', QLocale.system().language() == QLocale.Chinese) is True
        self.through = prefs.get('through') is True
        zoom = prefs.get('zoom')
        self.flock = Flock(self.read_world(), zoom if zoom in (1, 2, 3, 4) else 2)
        self.views, self.splashes = {}, {}
        ids = prefs.get('birds', INITIAL)
        for key in ids if isinstance(ids, list) else INITIAL:
            if isinstance(key, str) and key in self.atlas.birds:
                self.add(self.atlas.birds[key])
        self.tray = QSystemTrayIcon(self.atlas.icon('wagtail'))
        self.tray.setToolTip('BirdFetch')
        self.menu = QMenu()
        self.menu.aboutToShow.connect(self.rebuild)
        self.tray.setContextMenu(self.menu)
        self.tray.activated.connect(self.tray_click)
        self.rebuild()
        self.button = None
        if not testing:
            if QSystemTrayIcon.isSystemTrayAvailable():
                self.tray.show()
            else:
                # A reachable way back even with an empty flock or click-through.
                self.button = MenuButton('BirdFetch')
                self.button.setWindowTitle('BirdFetch')
                self.button.setIcon(self.atlas.icon('wagtail'))
                self.button.setMenu(self.menu)
                self.button.show()
            for view in self.views.values():
                view.show()
        self.last, self.next_read = time.monotonic(), 0
        self.timer = QTimer()
        self.timer.setTimerType(Qt.PreciseTimer)
        self.timer.timeout.connect(self.tick)
        if not testing:
            self.timer.start(33)

    def read_world(self):
        screens = [((i, s.name()), *s.availableGeometry().getRect())
                   for i, s in enumerate(QApplication.screens())]
        return World(screens, self.adapter.windows())

    def save(self):
        if self.settings:
            self.settings.setValue('flock', json.dumps(dict(
                zh=self.zh, through=self.through, zoom=self.flock.zoom,
                birds=[p.id for p in self.flock.pets])))
            self.settings.sync()

    def close(self):
        self.timer.stop()
        self.tray.hide()
        self.adapter.close()
        for view in [*self.views.values(), *self.splashes.values(), self.menu]:
            view.close()
        if self.button:
            self.button.hide()

    def tick(self):
        now = time.monotonic()
        dt, self.last = now - self.last, now
        f = self.flock
        if not f.drops and (f.paused or not f.pets) and not self.splashes:
            return
        if now >= self.next_read:
            f.world = self.read_world()
            idle = self.adapter.idle()
            f.quiet = idle is None or idle < 20
            self.next_read = now + .32
        f.advance(dt)
        if not f.paused:
            for view in self.views.values():
                view.sync()
        for drop in self.splashes.keys() - set(f.drops):
            self.splashes.pop(drop).deleteLater()
        for drop in f.drops:
            if drop not in self.splashes:
                self.splashes[drop] = Splash(drop)
                self.splashes[drop].show()
            else:
                self.splashes[drop].sync()

    def add(self, bird):
        pet = self.flock.add(bird)
        self.views[pet] = BirdView(self, pet)
        return pet

    def select(self, bird, pet=None):
        self.flock.world = self.read_world()
        if pet:
            pet.set_species(bird)
            pet.travel('hang' if pet.owl else 'nearby', immediate=True)
            self.views[pet].sync()
        else:
            self.views[self.add(bird)].show()
        self.flock.paused = False
        self.save()

    def remove(self, pet):
        self.flock.pets.remove(pet)
        view = self.views.pop(pet)
        view.hide()
        view.deleteLater()
        self.save()

    def tr(self, en, zh):
        return zh if self.zh else en

    def name(self, b):
        return self.tr(b.name, b.zh)

    def chooser(self, menu, pet=None):
        collator = QCollator(QLocale('zh_CN' if self.zh else 'en_US'))
        for size, en, zh in [(12, 'Small', '小型'), (16, 'Medium', '中型'), (20, 'Large', '大型')]:
            birds = [b for b in self.atlas.birds.values() if b.size == size]
            sub = menu.addMenu(f'{self.tr(en, zh)}  ·  {len(birds)}')
            sub.setToolTipsVisible(True)
            for bird in sorted(birds, key=lambda b: collator.sortKey(self.name(b))):
                action = item(sub, self.name(bird), lambda b=bird: self.select(b, pet),
                              checked=True if pet and bird.id == pet.id else None)
                action.setIcon(self.atlas.icon(bird.id))
                action.setToolTip(self.tr(bird.zh, bird.name))

    def resume(self, callback):
        self.flock.paused = False
        callback()

    def actions(self, menu, pet):
        tr, b = self.tr, pet.bird
        menu.addSection(self.name(b))
        if b.id == 'night-heron':
            item(menu, tr('Stretch neck', '伸长脖子'), lambda: self.resume(lambda: pet.perform('stretch')))
        if b.displayFrames:
            item(menu, tr('Courtship display', '求偶展示'), lambda: self.resume(pet.court),
                 enabled=bool(pet.can_court))
        item(menu, tr(b.title, b.titleZh), lambda: self.resume(pet.perform))
        item(menu, tr(b.extraTitle, b.extraZh), lambda: self.resume(lambda: pet.perform('extra')))
        guide = QUrl(self.guide)
        guide.setFragment(b.id)
        item(menu, tr('Show in field guide', '在图鉴中查看'), lambda: QDesktopServices.openUrl(guide))
        menu.addSeparator()
        item(menu, tr('Poop now', '立即拉屎'), pet.poop)
        item(menu, tr('Fly somewhere', '换个地方'), lambda: self.resume(pet.travel))
        item(menu, tr('Perch on a window', '停在窗口上沿'), lambda: self.resume(lambda: pet.travel('window')),
             enabled=any(e.kind == 'window' for e in pet.ledges))
        item(menu, tr('Land at screen bottom', '停在屏幕底部'), lambda: self.resume(lambda: pet.travel('floor')))
        if pet.owl:
            item(menu, tr('Hang upside down', '倒挂'), lambda: self.resume(lambda: pet.travel('hang')))
        menu.addSeparator()
        self.chooser(menu.addMenu(tr('Change bird', '换一只鸟')), pet)
        item(menu, tr('Remove bird', '移除这只鸟'), lambda: self.remove(pet))

    def context(self, pet, point):
        menu = QMenu()
        self.actions(menu, pet)
        menu.exec(point)
        menu.deleteLater()

    def language(self, zh):
        self.zh = zh
        self.save()

    def toggle_through(self):
        self.through = not self.through
        for view in self.views.values():
            view.click_through(self.through)
        self.save()

    def zoom(self, size):
        self.flock.zoom = size
        self.flock.world = self.read_world()
        for pet, view in self.views.items():
            pet.travel('nearby', immediate=True)
            view.sync()
        self.save()

    def tray_click(self, reason):
        if reason == QSystemTrayIcon.Trigger:
            self.menu.popup(QCursor.pos())

    def rebuild(self):
        menu, f, tr = self.menu, self.flock, self.tr
        # clear() removes actions but leaves owned submenu widgets alive.
        for old in menu.findChildren(QMenu, options=Qt.FindDirectChildrenOnly):
            old.deleteLater()
        menu.clear()
        n = len(f.pets)
        menu.addSection(tr(f'BirdFetch  ·  {n} in your flock', f'BirdFetch  ·  共 {n} 只鸟'))
        for pet in f.pets:
            sub = menu.addMenu(self.atlas.icon(pet.id), self.name(pet.bird))
            self.actions(sub, pet)
        self.chooser(menu.addMenu(tr('Add bird', '添加小鸟')))
        item(menu, tr('Field guide', '鸟类图鉴'), lambda: QDesktopServices.openUrl(self.guide))
        menu.addSeparator()
        item(menu, tr('Fly together', '一起飞'), lambda: self.resume(self.fly_all))
        item(menu, tr('Resume', '继续活动') if f.paused else tr('Pause', '暂停活动'),
             lambda: setattr(f, 'paused', not f.paused))
        item(menu, tr('Click through birds', '鼠标穿透'), self.toggle_through, checked=self.through)
        sizes = menu.addMenu(tr('Overall scale', '整体缩放'))
        for n in range(1, 5):
            item(sizes, f'{n}×  ·  {48*n} × {32*n} px', lambda z=n: self.zoom(z), checked=n == f.zoom)
        langs = menu.addMenu('Language / 语言')
        for label, zh in [('English', False), ('简体中文', True)]:
            item(langs, label, lambda value=zh: self.language(value), checked=self.zh == zh)
        menu.addSeparator()
        item(menu, tr('Quit BirdFetch', '退出 BirdFetch'), QApplication.quit)

    def fly_all(self):
        for pet in self.flock.pets:
            pet.travel()
