#!/bin/sh
# Builds, copies the APK to docs/android with version.json, commits and pushes (GitHub Pages serves docs/).
set -e
cd "$(dirname "$0")/.."
sh tools/build.sh
V=$(grep versionName android/app/build.gradle.kts | sed 's/.*"\(.*\)".*/\1/')
C=$(grep versionCode android/app/build.gradle.kts | sed 's/[^0-9]//g')
mkdir -p docs/android && rm -f docs/android/*.apk
cp DriveBook.apk docs/android/DriveBook-$V.apk
SHA=$(sha256sum DriveBook.apk | cut -d' ' -f1); SIZE=$(stat -c %s DriveBook.apk)
NOTES=${NOTES:-"Improvements and fixes."}
printf '{"versionCode":%s,"versionName":"%s","url":"https://skibidi-null.github.io/drivebook/android/DriveBook-%s.apk","sha256":"%s","size":%s,"notes":"%s"}\n' "$C" "$V" "$V" "$SHA" "$SIZE" "$NOTES" > docs/android/version.json
cat > docs/android/index.html <<HTML
<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DriveBook for Android</title>
<body style="font-family:sans-serif;background:#0D1015;color:#EAEEF4;padding:24px;max-width:520px;margin:auto">
<h1>DriveBook</h1><p>Version $V</p><p><a style="display:inline-block;background:#2FD47E;color:#06120B;padding:14px 22px;border-radius:14px;font-weight:bold;text-decoration:none" href="DriveBook-$V.apk">Download APK</a></p>
<p style="color:#8D97A8">If Android asks, allow installing from this source. Your data stays on your phone.</p></body>
HTML
touch docs/.nojekyll
git add -A && git commit -q -m "DriveBook $V" ${TRAILER:+-m "$TRAILER"} && git push -q
echo "published $V"
