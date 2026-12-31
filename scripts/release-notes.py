"""Print the changelog section for the build, checking the Git tag when present."""
import json
import os
from pathlib import Path
import plistlib
import re


root = Path(__file__).resolve().parents[1]
version = json.loads((root / "package.json").read_text(encoding="utf-8"))["version"]
mac = plistlib.loads((root / "mac/Info.plist").read_bytes())
if mac["CFBundleShortVersionString"] != version:
    raise SystemExit(f"mac/Info.plist must match package.json version {version}")
if os.getenv("GITHUB_REF_TYPE") == "tag" and os.getenv("GITHUB_REF_NAME") != f"v{version}":
    raise SystemExit(f"Expected tag v{version}, got {os.getenv('GITHUB_REF_NAME')}")

changelog = (root / "CHANGELOG.md").read_text(encoding="utf-8")
sections = re.split(r"^## ", changelog, flags=re.MULTILINE)[1:]
notes = [s.partition("\n")[2].strip() for s in sections if s.startswith(f"[{version}]")]
if len(notes) != 1 or not notes[0]:
    raise SystemExit(f"Expected one nonempty '## [{version}]' section in CHANGELOG.md")
print(notes[0])
