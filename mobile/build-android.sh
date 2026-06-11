#!/bin/bash
# Build script for Android that sets Java 17

export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"

echo "Using Java: $(java -version 2>&1 | head -1)"
echo "JAVA_HOME: $JAVA_HOME"

cd "$(dirname "$0")/android"

# Stop any running daemons
./gradlew --stop 2>/dev/null

# Build the app
./gradlew assembleDebug "$@"
