#!/bin/sh
# The slow check, run by hand before asking to merge (about 5-10 minutes on a Mac): builds the app for an
# iPhone simulator and runs the screen tests.
# Needs Xcode (the Apple app that builds iPhone apps). Usage:  sh scripts/xcode-check.sh [build-only]
cd "$(git rev-parse --show-toplevel)" || exit 1
command -v xcodebuild >/dev/null 2>&1 || { echo "xcodebuild not found. Install Xcode from the App Store."; exit 1; }

# If the Mac points at the small "Command Line Tools" instead of the Xcode app, use the Xcode app
# for this run only (no sudo, nothing changed on your Mac).
if ! xcrun simctl help >/dev/null 2>&1; then
  app=$(ls -d /Applications/Xcode*.app 2>/dev/null | sort -V | tail -1)
  [ -n "$app" ] || { echo "Xcode.app not found in /Applications. Install Xcode from the App Store and open it once."; exit 1; }
  export DEVELOPER_DIR="$app/Contents/Developer"
  echo "Using $app for this run."
  xcrun simctl help >/dev/null 2>&1 || { echo "Open Xcode once and accept the license / let it install components, then run this again."; exit 1; }
fi

# Pick an installed iPhone simulator: prefer iPhone 15..17, newest first.
id=$(xcrun simctl list devices available -j | python3 -c '
import json, re, sys
d = json.load(sys.stdin)["devices"]
ios = sorted((k for k in d if "iOS" in k), key=lambda k: [int(x) for x in re.findall(r"\d+", k.split("iOS")[-1])])
for rt in reversed(ios):
    phones = [x for x in d[rt] if x["name"].startswith("iPhone")]
    for want in (r"^iPhone 1[5-7]$", r"^iPhone 1[5-7] Pro$", r"^iPhone"):
        m = [x for x in phones if re.search(want, x["name"])]
        if m:
            print(m[-1]["udid"]); print("Simulator:", m[-1]["name"], rt, file=sys.stderr); sys.exit()
')
[ -n "$id" ] || { echo "No iPhone simulator found. In Xcode: Settings > Components, install an iOS simulator."; exit 1; }

mkdir -p build
echo "Building (log: build/xcodebuild-build.log)..."
xcodebuild build-for-testing -project MieDouDuc.xcodeproj -scheme MieDouDuc \
  -destination "id=$id" -derivedDataPath build/DerivedData CODE_SIGNING_ALLOWED=NO \
  > build/xcodebuild-build.log 2>&1
status=$?
grep -E ': error:' build/xcodebuild-build.log | sort -u
[ $status -ne 0 ] && { echo "BUILD FAILED (see above, or build/xcodebuild-build.log)"; exit $status; }
echo "Build OK."
[ "$1" = "build-only" ] && exit 0

echo "Running screen tests (log: build/xcodebuild-test.log)..."
xcodebuild test-without-building -project MieDouDuc.xcodeproj -scheme MieDouDuc \
  -destination "id=$id" -derivedDataPath build/DerivedData \
  -resultBundlePath "build/ScreenTests-$(date +%H%M%S).xcresult" \
  > build/xcodebuild-test.log 2>&1
status=$?
grep -E '^Test Case .*(passed|failed)|: error:' build/xcodebuild-test.log
[ $status -ne 0 ] && echo "SCREEN TESTS FAILED" || echo "ALL OK"
exit $status
