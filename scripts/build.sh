#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
out=dist/BirdFetch.app
mkdir -p "$out/Contents/MacOS" "$out/Contents/Resources"
cp mac/Info.plist "$out/Contents/"
node scripts/assets.js "$out/Contents/Resources"
if test -f mac/BirdFetch.icns; then cp mac/BirdFetch.icns "$out/Contents/Resources"; fi
xcrun swiftc -swift-version 5 -O -target "$(uname -m)-apple-macosx13.0" mac/*.swift -o "$out/Contents/MacOS/BirdFetch"
codesign --force --sign - "$out"
codesign --verify --strict "$out"
