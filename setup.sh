#!/bin/sh
# One-time setup per fresh workspace. Everything comes from PyPI, npm and GitHub. Takes a few minutes.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
TOOLS=${TOOLS:-$HOME/tools}; export KOKORO_DIR=${KOKORO_DIR:-$HOME/models/kokoro}
mkdir -p "$TOOLS" "$KOKORO_DIR"
pip install --break-system-packages -q numpy scipy soundfile soxr numba pillow pyworld kokoro-onnx yt-dlp "earshot @ git+https://github.com/Leonxlnx/earshot"
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s "$KOKORO_DIR/kokoro.onnx" ] || curl -sSfL -o "$KOKORO_DIR/kokoro.onnx" "$B/kokoro-v1.0.onnx"
[ -s "$KOKORO_DIR/voices.bin" ] || curl -sSfL -o "$KOKORO_DIR/voices.bin" "$B/voices-v1.0.bin"
[ -d "$TOOLS/lemo-opuscar" ] || git clone --quiet --depth 1 --filter=blob:none --sparse https://github.com/lemomo-ai/lemo-opuscar "$TOOLS/lemo-opuscar"
(cd "$TOOLS/lemo-opuscar" && git sparse-checkout set core styles/ukiyoe styles/paper-lantern styles/gilded-illumination >/dev/null)
[ -d "$TOOLS/youtube-agent-skill" ] || git clone --quiet --depth 1 https://github.com/Jakeschincariol/youtube-agent-skill "$TOOLS/youtube-agent-skill"
(cd "$HERE" && [ -d node_modules/playwright-core ] || npm install --no-audit --no-fund --loglevel=error)
command -v google-chrome >/dev/null || echo "! google-chrome not found: set CHROME to a Chromium binary (npx playwright-core install chromium-headless-shell)"
ffmpeg -version | head -1
echo "ready: LEMO=$TOOLS/lemo-opuscar KOKORO_DIR=$KOKORO_DIR YTSKILL=$TOOLS/youtube-agent-skill"
