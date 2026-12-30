#!/usr/bin/env bash
# Versi Android (HP dan tablet), tanpa Android Studio. Alat Ubuntu: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-21-jdk
# KUNCI = berkas keystore. Simpan baik-baik: pembaruan aplikasi harus ditandatangani dengan kunci yang sama.
set -euo pipefail; cd "$(dirname "$0")/.."; JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; T=rilis/.android; KUNCI=${KUNCI:-rilis/kopikeliling.keystore}; SANDI=${SANDI:-kopikeliling}
rm -rf $T; mkdir -p $T/kelas $T/assets; cp -r dist $T/assets/gim; rm -f $T/assets/gim/sw.js
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d $T/kelas $(find aplikasi/android/src -name '*.java') 2>&1 | grep -v -i "warning\|Picked up" || true
dalvik-exchange --dex --output=$T/classes.dex $T/kelas
aapt package -f -M aplikasi/android/AndroidManifest.xml -S aplikasi/android/res -A $T/assets -I "$JAR" -0 mp3 -0 webp -F $T/mentah.apk
(cd $T && aapt add mentah.apk classes.dex > /dev/null); zipalign -f -p 4 $T/mentah.apk $T/rata.apk
[ -f "$KUNCI" ] || keytool -genkeypair -keystore "$KUNCI" -storepass "$SANDI" -keypass "$SANDI" -alias gim -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=YOFASADILA STUDIO" 2> /dev/null
apksigner sign --ks "$KUNCI" --ks-pass "pass:$SANDI" --key-pass "pass:$SANDI" --min-sdk-version 24 --out rilis/KopiKeliling-Android.apk $T/rata.apk; apksigner verify --verbose --min-sdk-version 24 rilis/KopiKeliling-Android.apk | head -5; rm -rf $T; ls -la rilis/*.apk
