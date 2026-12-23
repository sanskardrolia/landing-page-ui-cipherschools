# CipherSchools product video

60 seconds, 1920 × 1080, 60 fps. Built with Remotion.

- `npm install`, then `npm run studio` to preview and edit, `npm run render` to export to `out/`.
- `src/timeline.js` holds every cut and sound cue. Change a cue there, then run `sh audio/build.sh` to rebuild the soundtrack (needs Python with numpy, and ffmpeg).
- Music and effects are made in `audio/make.py`, so there is nothing to license.
- `public/screens/` are captures of the real app with a sample learner.
- Remotion is free for individuals and for companies of up to 3 people; larger companies need a licence: https://www.remotion.dev/license
