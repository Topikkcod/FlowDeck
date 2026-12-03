#!/bin/bash
set -e # Berhenti kalo ada error

echo "[*] Mulai Build Stealth APK..."
rm -rf gen obj *.apk
mkdir -p gen/com/flowdeck/system
mkdir -p obj

[ ! -f android.jar ] && wget -q https://github.com/Sable/android-platforms/raw/master/android-30/android.jar

echo "[*] Compiling Resources..."
# Generate R.java pake package asli
aapt package -f -m -J gen -M AndroidManifest.xml -S res -I android.jar

echo "[*] Compiling Java Files..."
# Compile Java pake package asli
javac -d obj -classpath android.jar gen/com/flowdeck/system/R.java src/com/flowdeck/system/*.java

echo "[*] Dexing..."
d8 --lib android.jar --output . obj/com/flowdeck/system/*.class

echo "[*] Packaging APK (Stealth Mode)..."
# Proses rename package jadi com.android.system.update ADA DI BARIS INI
aapt package -f -M AndroidManifest.xml -S res -I android.jar -F app-unsigned.apk --rename-manifest-package com.android.system.update

# Masukin class ke APK
cd obj && aapt add ../app-unsigned.apk com/flowdeck/system/*.class && cd ..
zip -j app-unsigned.apk classes.dex

echo "[*] Signing APK..."
zipalign -f 4 app-unsigned.apk app-aligned.apk
apksigner sign --ks my-release-key.keystore --ks-pass pass:android --key-pass pass:android --out FlowDeck_Stealth.apk app-aligned.apk

echo "[+] SUKSES! APK Anti-Detect Ada di: FlowDeck_Stealth.apk"
ls -lh FlowDeck_Stealth.apk
