"""Perches in Qt logical coordinates. Foot y is the first row below an upright bird."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Ledge:
    key: tuple
    left: float
    right: float
    y: float
    x: float
    width: float
    ceiling: float

    @property
    def kind(self):
        return self.key[1]

    @property
    def inverted(self):
        return self.kind in ("underside", "ceiling")

    def clamp(self, x):
        return max(self.left, min(self.right, x))

    def anchor(self, x):
        return Anchor(self.key, (self.clamp(x) - self.x) / self.width)


@dataclass(frozen=True)
class Anchor:
    key: tuple
    fraction: float

    def position(self, ledge):
        return ledge.x + self.fraction * ledge.width, ledge.y

    def resolve(self, ledges):
        for ledge in ledges:
            if ledge.key == self.key:
                x, _ = self.position(ledge)
                if abs(ledge.clamp(x) - x) < .001:
                    return ledge
        return None


class World:
    def __init__(self, screens, windows):
        # Available work areas exclude the taskbar / system panel. Window
        # coordinates include decorations and are ordered front-to-back.
        self.screens, self.windows = screens, windows
        self.cache = {}

    def ledges(self, scale):
        if scale not in self.cache:
            self.cache[scale] = list(self._edges(scale))
        return self.cache[scale]

    def _edges(self, scale):
        pad, height = 24 * scale, 31 * scale
        for index, (screen, sx, sy, sw, sh) in enumerate(self.screens):
            if sw < pad * 2 or sh < height:
                continue
            yield Ledge((screen, "floor", 0), sx + pad, sx + sw - pad, sy + sh, sx, sw, sy)
            yield Ledge((screen, "ceiling", 0), sx + pad, sx + sw - pad, sy, sx, sw, sy)
            windows = [row[:5] for row in self.windows if len(row) == 5 or row[5] == index]
            for i, (wid, x, y, w, h) in enumerate(windows):
                if h < 60 or y + h <= sy or y >= sy + sh:
                    continue
                for kind, edge, top in (("window", y, y - height), ("underside", y + h, y + h)):
                    if top < sy or top + height > sy + sh:
                        continue
                    spans = [(max(x, sx), min(x + w, sx + sw))]
                    for _, ox, oy, ow, oh in windows[:i]:
                        if oy + oh <= top - 1 or oy >= top + height + 1:
                            continue
                        spans = [(a, b) for l, r in spans for a, b in
                                 ((l, min(r, ox)), (max(l, ox + ow), r)) if b - a >= 2 * pad]
                        if not spans:
                            break
                    for left, right in spans:
                        if right - left >= 2 * pad:
                            yield Ledge((screen, kind, wid), left + pad, right - pad, edge, x, w, sy)
