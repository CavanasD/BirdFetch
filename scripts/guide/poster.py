"""Render the bilingual print edition from the same packed atlas as the app."""
import json
import os
from pathlib import Path
import sys

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
from PySide6.QtCore import QRect, Qt
from PySide6.QtGui import QColor, QFont, QFontDatabase, QFontMetrics, QGuiApplication, QImage, QPainter


app = QGuiApplication([])
root = Path(__file__).resolve().parents[2]
src = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "dist/assets"
out = Path(sys.argv[2]) if len(sys.argv) > 2 else root / "docs/field-guide.png"
birds = json.loads((src / "birds.json").read_text(encoding="utf-8"))
frames = (src / "birds.rgba").read_bytes()
columns, width, height = 5, 300, 228
rows = (len(birds) + columns - 1) // columns
margin, top = 48, 152
right = margin + columns * width
image = QImage(right + margin, top + height * rows + margin, QImage.Format.Format_RGB32)
paper, ink, muted, line = "#f8f6ed", "#173e35", "#526e62", "#bfcabd"
image.fill(QColor(paper))
p = QPainter(image)
p.setRenderHint(QPainter.RenderHint.SmoothPixmapTransform, False)
serif = ["Georgia", "Songti SC", "Noto Serif CJK SC", "SimSun", "DejaVu Serif"]
sans = ["Helvetica Neue", "Segoe UI", "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei"]
mono = ["Menlo", "Consolas", "DejaVu Sans Mono"]
available = set(QFontDatabase.families())
center = Qt.AlignmentFlag.AlignCenter
left = Qt.AlignmentFlag.AlignLeft | Qt.AlignmentFlag.AlignVCenter
end = Qt.AlignmentFlag.AlignRight | Qt.AlignmentFlag.AlignVCenter


def label(text, box, size, font=sans, color=ink, bold=False, align=center):
    f = QFont()
    f.setFamilies([name for name in font if name in available])
    f.setBold(bold)
    f.setPixelSize(size)
    while size > 12 and QFontMetrics(f).horizontalAdvance(text) > box.width() - 4:
        size -= 1
        f.setPixelSize(size)
    p.setFont(f)
    p.setPen(QColor(color))
    p.drawText(box, align, text)


def draw(bird, cx, floor, scale):
    start = bird["indices"][0] * 48 * 32 * 4
    pixels = frames[start:start + 48 * 32 * 4]
    frame = QImage(pixels, 48, 32, QImage.Format.Format_RGBA8888)
    clip = QRect(cx - 24 * scale, floor - 31 * scale, 48 * scale, 32 * scale)
    # Retain the edges of pale and white plumage on cream paper.
    shadow = frame.copy()
    mask = QPainter(shadow)
    mask.setCompositionMode(QPainter.CompositionMode.CompositionMode_SourceIn)
    mask.fillRect(shadow.rect(), QColor(35, 68, 61, 42))
    mask.end()
    p.drawImage(clip.translated(1, 2), shadow)
    p.drawImage(clip.translated(-1, -1), shadow)
    p.drawImage(clip, frame)


draw(next(b for b in birds if b["id"] == "wagtail"), margin + 48, 107, 2)
label("BirdFetch", QRect(margin + 108, 36, 326, 76), 57, serif, bold=True, align=left)
label("鸟类图鉴", QRect(margin + 443, 36, 206, 76), 41, serif, bold=True, align=left)
label("FIELD GUIDE", QRect(margin + 646, 42, 260, 76), 23, mono, muted, align=left)
label(f"{len(birds)} 种  /  {len(birds)} SPECIES", QRect(right - 300, 16, 300, 55),
      23, mono, bold=True, align=end)
sizes = {12: ("S", "小型"), 16: ("M", "中型"), 20: ("L", "大型")}
legend = "       ".join(f"{letter}   {name}   {sum(b['size'] == size for b in birds)}"
                        for size, (letter, name) in sizes.items())
label(legend, QRect(right - 600, 61, 600, 56), 20, sans, muted, align=end)
p.fillRect(margin, top - 20, width * columns, 3, QColor(ink))

for index, bird in enumerate(birds):
    x, y = margin + index % columns * width, top + index // columns * height
    if index >= columns:
        p.fillRect(x, y - 3, width, 1, QColor(line))
    letter = sizes[bird["size"]][0]
    label(f"{index + 1:02d} · {letter}", QRect(x + 12, y + 8, 74, 26), 16, mono, muted, align=left)
    draw(bird, x + width // 2, y + 138, 4)
    label(bird["zh"], QRect(x + 4, y + 143, width - 8, 41), 26, serif, bold=True)
    label(bird["name"], QRect(x + 4, y + 183, width - 8, 29), 20, sans, muted)

p.fillRect(margin, top + rows * height, width * columns, 3, QColor(ink))
p.end()
if not image.save(str(out)):
    raise RuntimeError(f"Could not save {out}")
print(f"BirdFetch · {len(birds)} species · {out}")
