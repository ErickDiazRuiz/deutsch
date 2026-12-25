#!/usr/bin/env bash
# Compila la app solo con las herramientas del SDK de Android. Necesita ANDROID_HOME y Java 17.
set -euo pipefail
cd "$(dirname "$0")"; CODE="${1:-1}"
BT=$(ls -d "$ANDROID_HOME"/build-tools/3[4-9]* | grep -v rc | sort -V | tail -1)
JAR=$(ls -d "$ANDROID_HOME"/platforms/android-3[4-9]/android.jar | sort -V | tail -1) # solo versiones finales
echo "Herramientas: $BT · Plataforma: $JAR"
rm -rf b; mkdir -p b/gen b/classes
"$BT/aapt2" compile --dir res -o b/res.zip
"$BT/aapt2" link -o b/base.apk -I "$JAR" --manifest AndroidManifest.xml --java b/gen --min-sdk-version 26 --target-sdk-version 34 --version-code "$CODE" --version-name "1.$CODE" b/res.zip
find src b/gen -name '*.java' > b/files
javac -Xlint:-options -source 11 -target 11 -encoding UTF-8 -classpath "$JAR" -d b/classes @b/files
find b/classes -name '*.class' -print0 | xargs -0 "$BT/d8" --release --lib "$JAR" --min-api 26 --output b
(cd b && zip -q -j base.apk classes.dex)
"$BT/zipalign" -f -p 4 b/base.apk b/aligned.apk
[ -f firma.jks ] || keytool -genkeypair -keystore firma.jks -storepass meindeutsch -alias app -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Mein Deutsch"
"$BT/apksigner" sign --ks firma.jks --ks-pass pass:meindeutsch --out b/mein-deutsch.apk b/aligned.apk
"$BT/apksigner" verify --verbose b/mein-deutsch.apk | head -3; ls -la b/mein-deutsch.apk
