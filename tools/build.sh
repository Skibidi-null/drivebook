#!/bin/sh
# Copies the web app into the Android app and the GitHub Pages folder, then builds the APK.
set -e
cd "$(dirname "$0")/.."
rm -rf android/app/src/main/assets/www && mkdir -p android/app/src/main/assets/www docs
cp web/index.html web/style.css web/app.js web/icon.svg android/app/src/main/assets/www/
cp web/index.html web/style.css web/app.js web/icon.svg docs/
[ "$1" = "web" ] && exit 0
cd android && JAVA_HOME=$HOME/.local/opt/jdk17 ./gradlew -q assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../DriveBook.apk
echo "APK: $(pwd)/../DriveBook.apk"
