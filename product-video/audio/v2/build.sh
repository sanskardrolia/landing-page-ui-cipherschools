#!/bin/sh
# Rebuild public/soundtrack.mp3 from the cues in src/timeline.js. Needs python3 with numpy, ffmpeg and the Apple Loops library.
set -e
cd "$(dirname "$0")/.."
node -e "import('./src/timeline.js').then(m=>require('fs').writeFileSync('audio/cues.json',JSON.stringify(m.SOUNDS)))"
python3 audio/make.py
IN="-f f32le -ar 48000 -ac 2 -i audio/raw.f32"
I=$(ffmpeg -hide_banner -nostats $IN -af ebur128 -f null - 2>&1 | awk '/^ +I:/{print $2}' | tail -1)
G=$(python3 -c "print(round(-14.0-($I)+0.2,2))")
ffmpeg -v error -y $IN -af "volume=${G}dB,aresample=192000,alimiter=limit=0.72:attack=3:release=60:level=0,aresample=48000" -c:a pcm_s24le audio/soundtrack.wav
ffmpeg -v error -y -i audio/soundtrack.wav -b:a 256k public/soundtrack.mp3
rm audio/raw.f32
