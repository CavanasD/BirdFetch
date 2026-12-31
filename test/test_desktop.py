"""The real packed art is used throughout. No desktop, input access, or saved settings needed."""
import json
import os
from pathlib import Path
import random
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

os.environ.setdefault('QT_QPA_PLATFORM', 'offscreen')
from PySide6.QtCore import QPoint, QSettings, Qt
from PySide6.QtTest import QTest
from PySide6.QtWidgets import QApplication

from desktop.app import Controller
from desktop.flock import Flock
from desktop.native import Desktop, _logical
from desktop.views import Atlas
from desktop.world import World


ASSETS = Path(__file__).resolve().parents[1] / 'dist' / 'assets'
SCREEN = [('first', 0, 30, 1400, 815)]
app = QApplication.instance() or QApplication([])
app.setQuitOnLastWindowClosed(False)


def world(x=100):
    return World(SCREEN, [(1, 500, 200, 300, 400), (2, x, 300, 1000, 400)])


class Simulation(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.birds = Atlas(ASSETS).birds

    def setUp(self):
        random.seed(455)
        self.f = Flock(world())

    def play(self, seconds):
        for _ in range(round(seconds * 30)):
            self.f.advance(1 / 30)

    def test_front_window_splits_ledge_and_anchor_follows(self):
        pet = self.f.add(self.birds['wagtail'])
        options = [e for e in pet.ledges if e.kind == 'window' and e.y == 300]
        self.assertEqual([(e.left, e.right) for e in options], [(136, 464), (836, 1064)])
        pet.target = options[0].anchor(300)
        self.f.advance(0)
        self.assertEqual(pet.point, (300, 300))
        self.f.world = world(160)
        self.f.advance(0)
        self.assertEqual(pet.point, (360, 300))
        self.f.world = World(SCREEN, [])
        self.play(.5)
        self.assertFalse(pet.flight_duration)
        self.play(.5)
        self.assertTrue(pet.flight_duration)
        self.play(5)
        self.assertEqual(pet.point[1], 845)

    def test_hanging_drops_and_pause(self):
        owl = self.f.add(self.birds['eagle-owl'])
        self.assertTrue(owl.inverted)
        self.assertIn(owl.point[1], (600, 700))
        owl.poop()
        self.play(.2)
        self.assertEqual(owl.image, owl.bird.indices[-1])
        self.assertEqual(len(self.f.drops), 1)
        before = self.f.time
        self.f.paused = True
        self.play(8)
        self.assertEqual(self.f.time, before)
        self.assertFalse(self.f.drops)
        self.f.paused = False
        self.play(.2)
        self.assertIsNone(owl.release.pose)
        owl.travel('floor', immediate=True)
        self.assertFalse(owl.inverted)

    def test_drag_window_partially_offscreen_keeps_fraction(self):
        def move(x):
            windows = _logical([(5, x, 200, 1000, 500)], [(0, 0, 1400, 900, 1)])
            return World(SCREEN, windows).ledges(2)
        edge = next(e for e in move(0) if e.kind == 'window')
        anchor = edge.anchor(500)
        after = anchor.resolve(move(-200))
        self.assertEqual(anchor.position(after), (300, 200))
        self.assertIsNone(anchor.resolve(move(-500)))

    def test_heron_stretch_and_head_turn_stay_on_screen(self):
        self.f.world = World(SCREEN, [(42, 50, 130, 900, 600)])
        pet = self.f.add(self.birds['night-heron'])
        self.assertEqual(pet.point[1], 130)
        poses = set()
        for _ in range(115):
            self.f.advance(1 / 30)
            if pet.image < 0:
                neck = (-pet.image - 1) // 5 + 1
                self.assertLessEqual((31 + neck) * pet.scale, 100)
                poses.add((-pet.image - 1) % 5)
        self.assertEqual(poses, set(range(5)))
        self.assertEqual(pet.image, pet.bird.indices[0])

    def test_quiet_time_and_departure_spacing(self):
        fisher = self.f.add(self.birds['kingfisher'])
        other = self.f.add(self.birds['capped-kingfisher'])
        before = fisher.point
        fisher.next_flight = fisher.next_poop = 0
        self.play(60)
        self.assertFalse(fisher.flight_duration or self.f.drops)
        self.assertEqual(fisher.point, before)
        self.f.quiet = False
        fisher.next_flight = other.next_flight = 0
        self.f.advance(.03)
        self.assertTrue(fisher.flight_duration)
        self.assertFalse(other.flight_duration)

    def test_pair_and_solo_display(self):
        self.f.world = World(SCREEN, [(7, 100, 340, 1100, 350)])
        a, b = [self.f.add(self.birds['turtle-dove']) for _ in range(2)]
        self.assertAlmostEqual(abs(a.point[0] - b.point[0]), 108)
        self.f.advance(.1)
        self.assertIsNone(a.court_start)
        self.f.quiet = False
        self.f.advance(.1)
        self.assertNotEqual(a.left, b.left)
        self.assertAlmostEqual(b.court_start - a.court_start, .85)
        self.play(5)
        self.assertIsNone(a.court_start)
        self.assertIsNone(b.court_start)
        self.f.pets.pop()
        a.court()
        self.assertIsNotNone(a.court_start)

    def test_secondary_actions_and_flights_for_every_species(self):
        for b in self.birds.values():
            with self.subTest(id=b.id):
                self.f = Flock(world())
                pet = self.f.add(b)
                pet.perform('extra')
                self.play(.6)
                self.assertIn(pet.image, b.extraFrames)
                pet.travel('floor')
                self.play(5)
                self.assertEqual(pet.point[1], 845)
                self.assertFalse(pet.inverted or pet.flight_duration)


class QtControls(unittest.TestCase):
    def setUp(self):
        self.ui = Controller(ASSETS, testing=True, adapter=Desktop())
        self.addCleanup(self.ui.close)

    def test_bilingual_selection_menu_and_transparency(self):
        ui = self.ui
        ui.language(True)
        ui.rebuild()
        actions = {a.text(): a for a in ui.menu.actions()}
        groups = actions['添加小鸟'].menu().actions()
        self.assertEqual(len(groups), 3)
        choices = {a.text(): a for group in groups for a in group.menu().actions()}
        self.assertEqual(set(choices), {b.zh for b in ui.atlas.birds.values()})
        choices['朱鹮'].trigger()
        pet = ui.flock.pets[-1]
        self.assertEqual(pet.id, 'ibis')
        ui.zoom(3)
        self.assertEqual(ui.views[pet].width(), 180)
        actions['鼠标穿透'].trigger()
        for view in ui.views.values():
            self.assertTrue(view.windowFlags() & Qt.WindowTransparentForInput)
        ui.toggle_through()
        ui.remove(pet)
        self.assertEqual(len(ui.views), 3)
        ui.rebuild()
        self.assertTrue(any(a.text() == '暂停活动' for a in ui.menu.actions()))

    def test_drag_double_click_and_drop_cleanup(self):
        pet = self.ui.flock.pets[0]
        view = self.ui.views[pet]
        view.show()
        app.processEvents()
        p = QPoint(20, 20)
        QTest.mousePress(view, Qt.LeftButton, pos=p)
        QTest.mouseMove(view, p + QPoint(15, 9))
        self.assertTrue(pet.dragging)
        QTest.mouseRelease(view, Qt.LeftButton, pos=p)
        self.assertFalse(pet.dragging)
        self.assertTrue(pet.flight_duration)
        pet.travel('floor', immediate=True)
        QTest.mouseDClick(view, Qt.LeftButton, pos=p)
        self.ui.tick()
        self.assertEqual(len(self.ui.splashes), 1)
        splash = next(iter(self.ui.splashes.values()))
        self.assertTrue(splash.windowFlags() & Qt.WindowTransparentForInput)
        pet.release.age = .45
        self.assertFalse(splash.grab().isNull())
        self.ui.flock.paused = True
        self.ui.last -= 10
        self.ui.tick()
        self.assertFalse(self.ui.splashes)

    def test_persistence(self):
        with TemporaryDirectory() as tmp:
            cfg = QSettings(str(Path(tmp, 'test.ini')), QSettings.IniFormat)
            self.ui.settings = cfg
            self.ui.language(True)
            self.ui.zoom(4)
            self.ui.toggle_through()
            self.ui.remove(self.ui.flock.pets[0])
            self.assertEqual(json.loads(cfg.value('flock'))['birds'], ['woodcock', 'eagle-owl'])
            with patch('desktop.app.QSettings', return_value=cfg):
                restored = Controller(ASSETS, adapter=Desktop())
                try:
                    self.assertTrue(restored.zh and restored.through)
                    self.assertEqual(restored.flock.zoom, 4)
                    self.assertEqual([p.id for p in restored.flock.pets], ['woodcock', 'eagle-owl'])
                finally:
                    restored.close()
