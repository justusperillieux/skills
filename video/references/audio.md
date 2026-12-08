# Audio

The score is code, so every hit lands on its frame and nothing needs
licensing. You cannot listen, so you verify by measurement and say so in the
handoff.

## Structure

- `audio/voices.ts` is the library. `createMix({ seconds, offset })` returns
  the voices and the mixdown:
  - **drums:** `kick`, `clap`, `hat`, `tom`;
  - **tonal:** `bass`, `pad`, `pluck`, `string` (Karplus–Strong: lyre, harp),
    `bell`;
  - **effects:** `riser`, `impact`, `subDrop`, `whoosh`, `pop`, `tick`,
    `sparkle`;
  - **gate-safe:** `heartbeat`, `air`;
  - **controls:** `gate(a, b)`, `fadeOut(s)`, `write(path)`.
- **Buses:**
  - `main` is dry;
  - `duck` is sidechained to every `kick` (bass, pads, arps);
  - `post` is added after gates and saturation, so it sounds inside a
    silence gate.
- `audio/score.ts` is the arrangement: it reads `src/cues.ts` and places
  sounds. Add a visual event as a cue first, then give it a sound here.
- `audio/master.ts` runs a two-pass loudnorm to −12 LUFS / −1 dBTP and
  prints the ebur128 summary.

## Arranging against the cues

- **One sound per on-screen event:**
  - a tick or pluck per item landing;
  - a pop per word of a hit;
  - a bell or chord on a named reveal;
  - an impact plus a sub drop on the break.
- **Arc the bed:**
  - the pattern act is sparse (pad, heartbeat or ticks, maybe a march);
  - the build adds a riser and a snare roll (quarters → eighths →
    sixteenths);
  - the release is the full groove (four-on-the-floor, claps, hats, bass,
    arp);
  - the product act is a half-time groove;
  - the mark is one resolving chord, then a fade.
- **Harmony with an arc:** vi–IV–I–V starts wistful and resolves bright.
  Minor modes and drones suit "ancient" registers; resolve to the major on
  the release.
- **Leitmotif:** the hook's sound returns at the callback.
- **The gate:** `mix.gate(a, b)` cuts everything to digital silence. Let a
  riser run *into* the gate, so the silence interrupts it. Use the post bus
  only if the silence needs a pulse (a heartbeat) or a breath into the
  release.
- **Masking:** a soft pop under a full groove is inaudible. Give a hit inside
  a loud section its own whoosh, impact or bell.

## Measure

```bash
npm run audio      # score + master
npm run measure    # integrated LUFS, true peak, RMS per section, gate silence, onset per cue
npm run measure -- out/film.mp4   # re-measure the encoded master
```

- **Integrated:** about −12 LUFS (−11 to −14 is fine). True peak ≤ −1 dBTP.
  AAC encoding can add ~0.3 dB of peak; re-measure the mp4.
- **Sections:** the RMS per section should follow the arc: the pattern
  quieter than the release, and the gate at −inf.
- **Onsets:** every cue should jump ≥ 1 dB in the 60 ms after it. Cues named
  `*Out` (exits) and gate edges are skipped.
- **Spectrogram**, for risers and impacts:
  `ffmpeg -i public/soundtrack.wav -lavfi showspectrumpic=s=1600x600 out/spec.png`.

## Handoff wording

"The audio was verified by measurement (−12.1 LUFS, −1.0 dBTP, digital
silence in the gate, an onset at every cue), not by ear. Give it a listen
before posting."
