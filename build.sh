#!/bin/bash
# Ubuntu 24.04: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk
set -e; cd "$(dirname "$0")"; J=/usr/lib/android-sdk/platforms/android-23/android.jar; B=build; rm -rf $B; mkdir -p $B/{gen,cls,assets}; cp -r web $B/assets/web
aapt package -f -m -J $B/gen -M android/AndroidManifest.xml -S android/res -A $B/assets -I $J -F $B/u.apk -0 woff2
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $J -d $B/cls $(find android/src $B/gen -name '*.java') 2>&1 | grep -v -E 'warning|Picked up|Note:' || true
dalvik-exchange --dex --min-sdk-version=26 --output=$B/classes.dex $B/cls; (cd $B && aapt add u.apk classes.dex >/dev/null)
zipalign -f -p 4 $B/u.apk $B/a.apk
: "${KS:=halkhata.keystore}"; V=$(sed -n 's/.*versionName="\([^"]*\)".*/\1/p' android/AndroidManifest.xml); mkdir -p dist
apksigner sign --ks "$KS" --ks-pass env:KS_PASS --ks-key-alias halkhata --out dist/personal-expense-v$V.apk $B/a.apk; apksigner verify -v dist/personal-expense-v$V.apk | head -5; ls -la dist
