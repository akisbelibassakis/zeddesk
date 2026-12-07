# Promo videos (made FROM the running app)

Scripts that drive the real app with Playwright, record it, and assemble the videos with ffmpeg.
Nothing here changes the emulator. Output goes to `promo/out/` (not in git); set `PROMO_OUT=/some/dir` to move it.

Needs: Node + Playwright (Chromium), ffmpeg, Python 3 with numpy and Pillow, and `node serve.js` running (http://localhost:8048).
Run from this folder, with `NODE_PATH` pointing to Playwright if it is installed globally: `NODE_PATH=$(npm root -g) node trailer.js`.

## Videos made
- `zeddesk-trailer.mp4` 41 s, 1920x1080 · `zeddesk-tour.mp4` 2:17, 1920x1080 (+ a 720p copy) · `zeddesk-portrait.mp4` 39 s, 1080x1920.
- Music: a chiptune made in code (`music.py`, no copyright). Tape screech: made in code from the border stripes (`states.py` + `asm.py`).
- Captions: drawn in the page (`lib.js` `cap`), English, large. End card drawn in the page from the real "zeddesk" outline.
- Game shown: Manic Miner 4 (free fan sequel, from the catalogue). Horace in the Mystic Woods was tried first.
- The end cards show https://akisbelibassakis.github.io/zeddesk/ (owner's choice; the repo is to be renamed to `zeddesk`). Change it in `trailer.js` and `portrait.js` (search for `Free in your browser`).

## How to remake
1. Record clips (each script records its scenes to `out/clips/*.webm`; an optional argument picks one scene):
   `node trailer.js` · `node tour.js` · `node portrait.js` (540x960 phone, upscaled 2x later) · `node mm.js` (Manic Miner, real-speed tape loading).
2. Tape sound: `python3 states.py mm 455:118:680:520` and `python3 states.py po-c 20:80:500:380` (writes `out/<clip>_states.txt`).
3. Music: `python3 music.py 40 out/music40.wav` · `python3 music.py 125 out/music125.wav 124` · `python3 music.py 40 out/music40p.wav 128`.
4. Assemble: `python3 mk_trailer.py` · `python3 mk_tour.py` · `python3 mk_portrait.py`. The list in each file says which part of which clip is used (`file, start s, length s, speed[, tape sound]`).
   720p copy: `ffmpeg -i out/zeddesk-tour.mp4 -vf scale=1280:720 -c:v libx264 -crf 24 -c:a aac out/zeddesk-tour-720p.mp4`.

Notes: the clips are recorded in real time (25 fps), so timing in the scripts is in seconds; a slow machine may need longer waits.
A segment must not ask for more seconds than its clip has, or the xfade chain stops early.
