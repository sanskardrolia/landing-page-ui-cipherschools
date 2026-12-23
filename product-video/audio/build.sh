#!/bin/sh
# Rebuild public/soundtrack.mp3 from the cues in src/timeline.js. Needs python3 with numpy, and ffmpeg.
set -e
cd "$(dirname "$0")/.."
node -e "import('./src/timeline.js').then(m=>require('fs').writeFileSync('audio/cues.json',JSON.stringify(m.SOUNDS)))"
python3 audio/make.py
ffmpeg -v error -y -i audio/raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 audio/soundtrack.wav
ffmpeg -v error -y -i audio/soundtrack.wav -b:a 256k public/soundtrack.mp3
rm audio/raw.wav
