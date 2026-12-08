# Craft

## Beat sheet

Write this before building, and keep it current as the cues move. One row
per beat; times are song seconds.

| Time | Beat | Picture (camera move, what changes) | Sound | The reel moment | Holds OK? |
|---|---|---|---|---|---|
| 0–2 | Hook | The question over the strongest image, complete at frame 0 | Impact, sub drop | | |
| 2–8 | Pattern | One event per beat; a header orients | Tick per event, pad | | |
| 8 | Break | Hard gate to silence, then the violation | Silence → impact | | |
| 8–14 | Payoff | What the break reveals; the number, exact | Full groove | | |
| 14–16 | Answer | The hook's question answered | Bell chord | | |
| 16–18 | Mark | Name, one line, URL | Resolving chord | | |

A shot whose picture column reads "a card appears" gets redesigned.

## Timing (human, not AI)

- **Reading speed.** A viewer reads about 3–4 words per second once a line is
  complete; motion slows reading. Hold a few words ≥ 0.6 s, a sentence
  ≥ 1.2–1.5 s, and a card with a number ≥ 1.5 s, all counted from the moment
  the text is *complete*, not from when it starts to appear.
- **Words on the beat.** At 120 BPM, a word per eighth (0.25 s) reads as
  emphatic, a word per quarter (0.5 s) as deliberate. Don't stagger a
  sentence word by word; set it whole.
- **No overlaps.** Exit animations take 0.3–0.4 s. Start the next line's
  first word after the previous line is fully gone, and start counters after
  the card they replace has left.
- **Static is a choice.** Anything static past ~2 s needs a reason (tension,
  a payoff being read). Otherwise give the camera somewhere to go.
- **Count the gaps.** A near-empty screen for more than ~0.5 s reads as a
  glitch, not a pause, unless it is the deliberate silence before a break.

## Tension and release patterns

- **Pattern → break.** Events on the beat build an expectation, then one
  event violates it (scale, color, direction, silence). The tighter the
  pattern, the harder the break.
- **Silence gate.** A hard cut to digital silence for 0.5–2 s right before
  the release, with the picture dimmed or reduced to one element. Never fade
  into it; a fade reads as an ending.
- **Cold open on the payoff, then rewind.** Show the end state with a
  question ("How?"), scrub back to the start, and tell it. The rewind is the
  promise.
- **Rescale reveal.** Fit the axis to the pattern, then rescale on the break
  so the old pattern collapses into stubs. The data performs the drama.
- **Callback.** The hook's image returns at the payoff with new meaning (the
  shield that fell is the supplier that matters).
- **Accelerate.** Name the first few items slowly and on the beat, then let
  the rest stream in as an accelerating count up to the total. That says "a
  lot" without making the viewer read a list.

## Registers

- **Scored showreel.** A world with its own look and camera, cut to music,
  with impacts, risers and silence. Good for data stories and launches.
- **Cinematic UI.** Steep oblique close-ups of real UI floating in black,
  with a razor-thin focal plane, a slow motivated drift, hard cuts on the
  action, and foley only (no music). Good for product films.
- **Story or metaphor.** A historical or everyday analogy carries the
  mechanism, e.g. a phalanx where every shield covers the man beside it, for
  a supply chain. Map each step of the mechanism to one prop of the analogy.
  Fuse the analogy's visual language with the product's (black-figure pottery
  turning into neon circuitry), and make the turn between them the release.

## Type

- Few words, at dramatic scale, as design: rise per word, leave upward with a
  blur. Never a subtitle under a headline; that is two ideas.
- Auto-fit every line to its column (`fit()` in `src/type.tsx`) and wrap
  balanced (`wrap()`), so any data drops in without overflow.
- One orienting header per section, which may be live (a count that ticks
  with the action).
- Colors encode meaning consistently: one accent for good, one for risk, the
  product's own palette for everything else.

## Transitions

- Carry an element across the cut. A dot glides from the chart tip to where a
  UI box opens; a shield folds into the logo.
- Use a dip to black or a hard cut. White or grey flashes over a busy frame
  read as render errors.
- Flash and shake only on impacts, and keep them small.

## Variety (avoid "one trick")

Mix scale contrast, parallax layers, match cuts, speed ramps, a counter, a
rescale, a camera dive into one card, color and light shifts, particles.
Don't give every element the same spring.
