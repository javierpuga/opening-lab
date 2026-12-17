#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
app=build/Opening-Lab.app
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
swiftc -swift-version 5 -target arm64-apple-macosx13.0 -D AUTH_TEST mac/main.swift -o build/test-login
build/test-login
swiftc -swift-version 5 -target arm64-apple-macosx13.0 -O mac/main.swift -o "$app/Contents/MacOS/OpeningLab"
cp mac/Info.plist "$app/Contents/"
cp docs/index.html mac/main.swift mac/OpeningLab.icns LICENSE "$app/Contents/Resources/"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
