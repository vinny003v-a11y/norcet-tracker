#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="/home/antigravity/norcet_tracker"
BUILD_TOOLS="/opt/android-sdk/build-tools/35.0.0"
PLATFORM="/opt/android-sdk/platforms/android-35/android.jar"
OUT_APK="$PROJECT_DIR/NORCET-Tracker.apk"
KEYSTORE="$PROJECT_DIR/norcet-release.keystore"
BUILD_DIR="$PROJECT_DIR/build"

echo "==> Cleaning build directory..."
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/compiled_res" "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex"

echo "==> Generating signing keystore (if missing)..."
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -alias norcet_key \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass norcet123 \
    -keypass norcet123 \
    -dname "CN=NORCET Tracker, OU=StudyTools, O=Personal, L=India, S=DL, C=IN"
fi

echo "==> Step 1: Compile Android resources with aapt2..."
"$BUILD_TOOLS/aapt2" compile --dir "$PROJECT_DIR/res" -o "$BUILD_DIR/compiled_res.zip"

echo "==> Step 2: Link resources + AndroidManifest.xml + assets..."
"$BUILD_TOOLS/aapt2" link \
  -o "$BUILD_DIR/unsigned.apk" \
  -I "$PLATFORM" \
  --manifest "$PROJECT_DIR/AndroidManifest.xml" \
  --java "$BUILD_DIR/gen" \
  -A "$PROJECT_DIR/assets" \
  --auto-add-overlay \
  "$BUILD_DIR/compiled_res.zip"

echo "==> Step 3: Compile Java sources (targeting Java 8 bytecode for d8)..."
javac -source 1.8 -target 1.8 \
  -Xlint:-options \
  -classpath "$PLATFORM" \
  -d "$BUILD_DIR/classes" \
  $(find "$BUILD_DIR/gen" "$PROJECT_DIR/src" -name "*.java")

echo "==> Step 4: Convert bytecode to classes.dex with d8..."
"$BUILD_TOOLS/d8" \
  --lib "$PLATFORM" \
  --min-api 24 \
  --release \
  --output "$BUILD_DIR/dex" \
  $(find "$BUILD_DIR/classes" -name "*.class")

echo "==> Step 5: Pack classes.dex into APK..."
cp "$BUILD_DIR/unsigned.apk" "$BUILD_DIR/with_dex.apk"
(cd "$BUILD_DIR/dex" && zip -u -9 "$BUILD_DIR/with_dex.apk" classes.dex)

echo "==> Step 6: Align APK with zipalign..."
"$BUILD_TOOLS/zipalign" -f -p 4 "$BUILD_DIR/with_dex.apk" "$BUILD_DIR/aligned.apk"

echo "==> Step 7: Sign APK with apksigner (v1 + v2 + v3)..."
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias norcet_key \
  --ks-pass pass:norcet123 \
  --key-pass pass:norcet123 \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$OUT_APK" \
  "$BUILD_DIR/aligned.apk"

echo "==> Step 8: Verify signed APK..."
"$BUILD_TOOLS/apksigner" verify --verbose --print-certs "$OUT_APK" | head -n 12
ls -lh "$OUT_APK"
echo "==> BUILD SUCCEEDED: $OUT_APK"
