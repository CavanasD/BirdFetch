"""Ship the Qt client with prebuilt artwork to a machine without Node or Swift."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED


root = Path(__file__).resolve().parents[1]
out = root / "dist" / "BirdFetch-Windows-Linux-source.zip"
files = ["birdfetch.py", "requirements-runtime.txt", "docs/field-guide.png"]
files.extend(f"dist/assets/{name}" for name in ("birds.json", "birds.rgba", "neck.rgba", "field-guide.html"))
files.extend(sorted(p.relative_to(root) for p in (root / "desktop").glob("*.py")))
with ZipFile(out, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
    archive.write(root / "docs" / "quickstart.md", "BirdFetch/README.md")
    for file in files:
        archive.write(root / file, f"BirdFetch/{Path(file).as_posix()}")
print(out)
