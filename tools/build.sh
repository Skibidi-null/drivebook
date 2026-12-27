#!/bin/sh
# Copies the web app into the Android app and the GitHub Pages folder (the iPhone web app), then builds the APK.
set -e
cd "$(dirname "$0")/.."
FILES="index.html style.css app.js icon.svg icon-180.png icon-192.png icon-512.png manifest.webmanifest sw.js reminder.ics"
rm -rf android/app/src/main/assets/www && mkdir -p android/app/src/main/assets/www/fonts android/app/src/main/assets/www/cars android/app/src/main/assets/www/sounds docs/fonts docs/cars docs/sounds
for f in $FILES; do cp web/$f android/app/src/main/assets/www/; cp web/$f docs/; done
cp web/fonts/* android/app/src/main/assets/www/fonts/; cp web/fonts/* docs/fonts/
cp web/cars/* android/app/src/main/assets/www/cars/; cp web/cars/* docs/cars/
cp web/sounds/* android/app/src/main/assets/www/sounds/; cp web/sounds/* docs/sounds/
rm -f android/app/src/main/assets/www/sw.js android/app/src/main/assets/www/manifest.webmanifest android/app/src/main/assets/www/reminder.ics
[ "$1" = "web" ] && exit 0
cd android && JAVA_HOME=$HOME/.local/opt/jdk17 ./gradlew -q assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../Hisaabat.apk
echo "APK: $(pwd)/../Hisaabat.apk"
