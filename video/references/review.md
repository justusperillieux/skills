# Review

You are too close to your own plan to see your film. Every cut gets the same
loop, and a cut isn't done until it passes.

## The loop

1. **Key frames while building.** Bundle once and render a still at each
   cue that matters:

   ```bash
   npm run stills -- 0 3.8 6.2 6.9 8.8 10.8                   # → out/stills.png
   REMOTION_STORY=<EPISODE> npm run stills -- --no-bundle 0 6.9  # POSIX; on Windows set env var first
   ```

   Each still costs about a second, so check every episode and every hit this
   way before a full render.
2. **Draft and contact sheets.**

   ```bash
   npm run draft
   npm run sheet -- out/draft.mp4 4
   ```

   Read the 4 fps sheets (4 s per sheet) and look at *every* frame, not a
   sample. Pull full-size frames with `ffmpeg -ss <t> -i out/draft.mp4
   -frames:v 1 f.png` wherever detail matters, including transitions at 12
   fps (overlapping text hides there).
3. **Measure the audio** (`npm run measure`). Integrated loudness, RMS per
   section, gate silence, and an onset at every cue. A cue marked "no audible
   hit" gets a stronger sound or a quieter bed.
4. **Fresh-eyes critique.** Spawn a subagent with no context; that is the
   point. Give it only the video path and the prompt below. Never send your
   plan, the beat sheet or the expected answer.
5. **Triage.**
   - Findings that overlap your own are high priority.
   - Novel, concrete findings are bugs to inspect, not taste notes to
     dismiss.
   - Strike any number the critic could not have measured (receipts, below).
6. **Fix and re-render, then critique the new cut**, with a new subagent each
   time.

## Critic prompt (shorts)

```text
You are a first-time viewer and a tough short-form video editor (TikTok/Reels,
<audience>). Critique a <N>-second vertical motion-graphics film. You have no
other context; that is intentional.

Video: <absolute path to mp4>, 1080×1920 at 60 fps.
Extract frames with ffmpeg into your own new directory: 4 fps contact sheets
(-vf "fps=4,scale=270:-1,tile=8x2"), plus full-size single frames wherever you
need detail. Look at every frame. You cannot listen, so don't judge the audio.

Answer concretely, with timestamps:
1. What do you think it's about after 3 s, 10 s and the end? Would the hook
   stop a scroll?
2. Which beats are illegible? Text on screen too briefly to read (a few words
   need ≥ 0.6 s, a sentence ≥ 1.2–1.5 s), text too small for a phone (under
   ~30 px at 1080 wide), overlaps, or clutter.
3. Does tension and release land? Does the end feel like a payoff?
4. Is anything important in the top 250 px, bottom 380 px, or right 120 px?
5. *(For regulated/financial subjects)* Does anything read as advice, a
   recommendation, or a prediction?
6. The top 5 fixes, ranked by impact, each one specific and implementable
   (what, when, how).

Describe what you see in words. State no pixel size, duration or count unless
you ran a command that produced it, and quote that command beside the number.
Keep the report under 450 words. Don't edit any files.
```

## Receipts

A number in a critique is either a receipt or a guess, and once written down
the two look the same.

- A critic with only images can honestly report what it sees ("the line
  leaves before it can be read"), not measurements.
- If you need numbers (hold durations, text heights), ask for the command
  and its output beside each one, or measure it yourself from frames.
- Never fix a number by asking the critic to double-check its own figure.

## What critics caught in practice

Every one of these slipped past the author's own review:

- **Weak hook:** no subject signal before ~8 s, or a hook whose question is
  never answered.
- **Too short:** a title held ~0.6 s, or a card held ~1 s.
- **Glitches:**
  - the pre-roll shows the finished title, which then blanks and retypes;
  - two lines overlapping for 0.2 s during a handoff;
  - a counter fading in over the card it replaces;
  - washed-out flash frames that look like render errors.
- **Too small:** labels at 20–28 px, or a phone mockup too small to read.
- **False or loaded framing:**
  - a hit that contradicts the number on screen ("A $10 stock." over a $14
    close);
  - an unlabeled "%" column;
  - a big probability next to "Bear case" reading as a short call;
  - bull and bear weighed differently (risks show a %, catalysts show
    nothing).
- **Padding:** a list where the payoff should be, or a static phone held for
  2+ s.

## Acceptance checklist

- [ ] The idea works in a crude sketch; one sentence states it.
- [ ] Hook signal in 2 s, complete at frame 0, answered before the mark.
- [ ] Every hold meets the timing table; no text overlaps in transitions.
- [ ] Text ≥ 30 px; safe zones clear.
- [ ] Every number is computed from the data file; every hit is true of its frame.
- [ ] `npm run measure`: about −12 LUFS, ≤ −1 dBTP, gates silent, every cue an onset.
- [ ] A fresh-eyes critique of *this* cut, with findings triaged.
- [ ] The README lists commands, the timing principle, claims and sources.
