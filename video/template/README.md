# Video template

A 12 s vertical example film: a hook question, a steady pattern (one bar per
beat), a hard stop to silence, the outlier and its multiple, the answer, the
mark. Copy this directory, then replace `data/`, `src/story.ts`, the cue sheet
and the scenes with your film.

```bash
npm install
npm run audio                 # score + master → public/soundtrack.wav (−12 LUFS, −1 dBTP)
npm run measure               # LUFS, true peak, RMS per section, gate silence, onset per cue
npm run studio                # scrub in the browser
npm run stills -- 0 3.8 6.9   # key frames (song seconds) → out/stills.png
npm run draft                 # half-scale review render → out/draft.mp4
npm run sheet -- out/draft.mp4 4   # contact sheets, 4 fps
npm run render                # master → out/film.mp4 (H.264 CRF 16, 320k AAC)
npm run cover                 # cover still → out/cover.png
```

Node ≥ 23.6 runs the `.ts` scripts directly; ffmpeg is needed for mastering,
stills and sheets. Renders and `public/*.wav` are ignored.

## One timing source

`src/cues.ts` holds every event time in song seconds. The scenes and
`audio/score.ts` both read it, so a picture event and its sound move
together. Everything on screen is a pure function of song time. The first
`PREROLL` seconds show exactly the song-time-0 frame, so the thumbnail and
playback are continuous.

## Files

- `data/example.ts`: the data the film is cut from. Fetch real data into
  files like this.
- `src/story.ts`: every on-screen number and hit, computed from the data.
- `src/cues.ts`: the sections and cues.
- `src/Film.tsx`: the scenes.
- `src/type.tsx`: few-word hits that auto-fit their column (`Words`, `fit`,
  `wrap`).
- `src/anim.ts`: easings, spring, pulse, shake, flash.
- `audio/voices.ts`: the synth library.
- `audio/score.ts`: the arrangement.
- `audio/master.ts`: loudness mastering.
- `scripts/stills.ts`: bundle once, key-frame stills.
- `scripts/contact-sheet.ts`: contact sheets.
- `scripts/measure.ts`: audio verification.

## Claims (example)

- "6×" is `floor(310 / mean(42, 47, 44, 51, 46, 49, 48))`.
- "310 vs. ~47 a week" are the peak and the rounded mean of the first seven
  values.
- The answer ("One launch post.") is placeholder copy in `data/example.ts`.

Easing, spring, shake, synth voices, reverb and mastering are adapted from
[dzhng/skills](https://github.com/dzhng/skills) (MIT, see `../LICENSE`).
