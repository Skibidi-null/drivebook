#!/bin/sh
# Publishes a new version: commit and push. GitHub (.github/workflows/build-apk.yml) builds the APK,
# signs it with the key in the repository secrets and updates docs/android/version.json.
# Do NOT publish an APK built on this computer: android/keystore/drivebook-release.jks is an older
# key (used up to 1.2.1) and phones with 1.3.0 or newer would refuse it.
# Before running: bump versionCode/versionName in android/app/build.gradle.kts and write notes/release-notes.txt.
set -e
cd "$(dirname "$0")/.."
sh tools/build.sh web
V=$(grep versionName android/app/build.gradle.kts | sed 's/.*"\(.*\)".*/\1/')
git add -A && git commit -q -m "Hisaabat $V" ${TRAILER:+-m "$TRAILER"} && git push -q
echo "pushed $V; GitHub builds and publishes it in about 2 minutes"
