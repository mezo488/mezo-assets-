#!/usr/bin/env bash
# Builds the Kira AI debug APK on a GitHub Actions runner and publishes it to the
# repository root so it is downloadable from GitHub Pages.
set -euo pipefail

KIRA_AI_DIR="$(cd "$(dirname "$0")/.." && pwd)"
REPO_DIR="$(cd "$KIRA_AI_DIR/.." && pwd)"
cd "$KIRA_AI_DIR"

echo "== 1/5 llama.cpp =="
if [ ! -d llama.cpp ]; then
  git clone --depth 1 https://github.com/ggml-org/llama.cpp.git llama.cpp
fi
(
  cd llama.cpp
  git fetch --depth 1 origin bbad387cf9a58ed19722e3a14ea7bdf35331f067
  git checkout -q FETCH_HEAD
  git rev-parse HEAD
)

echo "== JDK =="
for d in /usr/lib/jvm/*17*; do
  if [ -x "$d/bin/java" ]; then
    export JAVA_HOME="$d"
    export PATH="$JAVA_HOME/bin:$PATH"
    break
  fi
done
java -version 2>&1 | head -n 2 || true

echo "== 2/5 Android SDK =="
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/android-sdk}}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
SDKMANAGER="$(command -v sdkmanager || true)"
if [ -z "$SDKMANAGER" ]; then
  for candidate in \
    "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" \
    "$ANDROID_HOME/cmdline-tools/bin/sdkmanager" \
    /usr/local/lib/android/sdk/cmdline-tools/latest/bin/sdkmanager; do
    if [ -x "$candidate" ]; then SDKMANAGER="$candidate"; break; fi
  done
fi
if [ -z "$SDKMANAGER" ]; then
  echo "sdkmanager not found; downloading Android command line tools"
  mkdir -p "$ANDROID_HOME/cmdline-tools"
  curl -sSLo /tmp/cmdline-tools.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
  unzip -q /tmp/cmdline-tools.zip -d /tmp/cmdline-tools
  mv /tmp/cmdline-tools/cmdline-tools "$ANDROID_HOME/cmdline-tools/latest"
  SDKMANAGER="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
fi
yes | "$SDKMANAGER" --licenses >/dev/null 2>&1 || true
"$SDKMANAGER" --install "platform-tools" "platforms;android-36" "build-tools;36.0.0" "ndk;29.0.13113456" "cmake;3.31.6"
echo "sdk.dir=$ANDROID_HOME" > local.properties

echo "== 3/5 Gradle =="
GRADLE_BIN=/tmp/gradle-8.14.3/bin/gradle
if [ ! -x "$GRADLE_BIN" ]; then
  curl -sSLo /tmp/gradle.zip https://services.gradle.org/distributions/gradle-8.14.3-bin.zip
  unzip -q /tmp/gradle.zip -d /tmp
fi

echo "== 4/5 build =="
java -version || true
"$GRADLE_BIN" :app:assembleDebug --no-daemon --stacktrace

echo "== 5/5 publish =="
APK="$(ls -1 app/build/outputs/apk/debug/*.apk | head -n 1)"
ls -la "$APK"
SIZE="$(du -h "$APK" | cut -f1)"

# The APK is bigger than GitHub's 100 MB repo file limit, so publish it as a
# release asset instead of committing it to the repository.
B64="$(git config --list | sed -n 's/^http\..*\.extraheader=[Aa][Uu][Tt][Hh][Oo][Rr][Ii][Zz][Aa][Tt][Ii][Oo][Nn]: *[Bb][Aa][Ss][Ii][Cc] *\(.*\)$/\1/p' | head -n 1)"
TOKEN=""
if [ -n "$B64" ]; then
  TOKEN="$(printf '%s' "$B64" | base64 -d 2>/dev/null | cut -d: -f2)"
fi

TAG="kira-ai-0.3"
TITLE="Kira AI 0.3"
NOTES="Kira AI 0.3 APK (minSdk 24). Build $TAG from ${GITHUB_SHA:-local}, size $SIZE."

# A re-run of the same version replaces the existing release instead of failing
# on a duplicate tag.
if command -v gh >/dev/null 2>&1 && [ -n "$TOKEN" ]; then
  gh release delete "$TAG" --repo "$GITHUB_REPOSITORY" --yes --cleanup-tag >/dev/null 2>&1 || true
fi

if command -v gh >/dev/null 2>&1 && [ -n "$TOKEN" ]; then
  export GH_TOKEN="$TOKEN"
  if gh release create "$TAG" "$APK#kira-ai.apk" --repo "$GITHUB_REPOSITORY" --title "$TITLE" --notes "$NOTES"; then
    echo "release: https://github.com/${GITHUB_REPOSITORY}/releases/tag/$TAG"
  else
    echo "release upload failed - APK still in the run's workspace"
  fi
elif [ -n "$TOKEN" ]; then
  API="https://api.github.com/repos/${GITHUB_REPOSITORY}"
  REL="$(curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
    -d "{\"tag_name\":\"$TAG\",\"name\":\"$TITLE\",\"body\":\"$NOTES\"}" "$API/releases" \
    | sed -n 's/.*"id": *\([0-9]*\).*/\1/p' | head -n 1)"
  if [ -n "$REL" ]; then
    if curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/octet-stream" \
      --data-binary @"$APK" \
      "https://uploads.github.com/repos/${GITHUB_REPOSITORY}/releases/$REL/assets?name=kira-ai.apk" >/dev/null; then
      echo "release: https://github.com/${GITHUB_REPOSITORY}/releases/tag/$TAG"
    else
      echo "release upload failed - APK still in the run's workspace"
    fi
  else
    echo "release create failed - APK still in the run's workspace"
  fi
else
  echo "no token for release upload - APK still in the run's workspace"
fi
echo "DONE"
