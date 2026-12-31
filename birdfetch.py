"""Entry point for Windows and Linux, both from source and in a frozen bundle."""
import os
from pathlib import Path
import sys


def main():
    test = '--self-test' in sys.argv
    if test:
        os.environ.setdefault('QT_QPA_PLATFORM', 'offscreen')
    elif sys.platform == 'linux':
        # XDG Shell does not allow global positioning. XWayland does, for X clients.
        if not os.environ.get('DISPLAY'):
            sys.exit('BirdFetch requires X11 or XWayland with DISPLAY set.')
        os.environ.setdefault('QT_QPA_PLATFORM', 'xcb')

    from PySide6.QtWidgets import QApplication
    from desktop.app import Controller

    root = Path(__file__).resolve().parent
    assets = root / 'assets' if getattr(sys, 'frozen', False) else root / 'dist' / 'assets'
    if not (assets / 'birds.json').is_file():
        sys.exit('Missing artwork. Run npm run assets before starting BirdFetch.')

    app = QApplication(sys.argv)
    app.setQuitOnLastWindowClosed(False)
    app.setApplicationName('BirdFetch')
    if app.platformName().startswith('wayland'):
        sys.exit('Native Wayland cannot place birds. Use X11 or QT_QPA_PLATFORM=xcb with XWayland.')
    ui = Controller(assets, testing=test)
    if test:
        try:
            expected = {'windows': 'windows', 'xcb': 'x11'}.get(app.platformName())
            if expected:
                assert ui.adapter.backend == expected
            for bird in ui.atlas.birds.values():
                for index in bird.indices + bird.extraFrames + bird.displayFrames:
                    assert not ui.atlas.image(index).isNull()
            for view in ui.views.values():
                assert not view.grab().isNull()
            ui.language(True)
            ui.rebuild()
            assert any(action.text() == '添加小鸟' for action in ui.menu.actions())
            ui.fly_all()
            for _ in range(160):
                ui.flock.advance(1 / 30)
            assert all(not pet.flight_duration for pet in ui.flock.pets)
            print(f'Passed Qt desktop self-test ({len(ui.atlas.birds)} species)')
        finally:
            ui.close()
        return 0
    app.aboutToQuit.connect(ui.close)
    return app.exec()


if __name__ == '__main__':
    sys.exit(main())
