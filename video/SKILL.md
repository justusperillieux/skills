---
name: video
description: >-
  Make motion-graphics videos in code with a synthesized, cue-locked score
  (Remotion): vertical shorts for TikTok, Reels, Shorts, and X, launch and
  promo films, data stories, and episodic series cut from live data. Use when
  asked to make, storyboard, cut, review, or iterate a motion-graphics video,
  animated explainer, social clip, series of episodes, or style variant of an
  existing film. For multi-agent cut critiques or rubric-scored multi-round
  refinement loops, start with council instead. Do not use for raw screen
  recordings or live app capture, static web/app UI styling (use ui-design), or
  product flow audits (use ux-audit).
---

# Video

A film is one idea, told with tension and release, at a pace a human can read,
with a score that hits when the picture hits. Code makes iteration cheap; it
does not supply the idea, the timing, or the taste.

**Prerequisites:** `Node >= 23.6` (for native TS execution of `audio/score.ts`
and `scripts/*.ts`), `ffmpeg` on `PATH`, and Remotion/Chromium (installed via
`npm install` inside the copied [`template/`](template/) package — never start
from a blank Remotion project; follow [`template/README.md`](template/README.md)
for setup, audio synthesis, draft render, and contact-sheet commands).

## Mode

- **Storyboard / premise only:** run Steps 1–3 and deliver the verified claim
  table, core premise shape, and music-timeline beat sheet.
- **Review-only:** inspect an existing cut using [`references/review.md`](references/review.md)
  (or escalate to [`council`](../council/SKILL.md)) without editing files.
- **Produce / iterate:** run Steps 1–8 until every item in
  [`references/review.md`](references/review.md)'s Acceptance Checklist passes.

## The idea comes first

- **Crude-sketch test:** state the film in one sentence and sketch it as boxes
  and text. If the crude version does not land, polish will not save it.
- **Shape the premise:** name the *pattern* (sets expectation), the *break*
  (violates it), the *payoff* (what the break reveals), and the *question* the
  hook asks that the payoff answers. Generate multiple options and keep the one
  backed by a real mechanism.

## Workflow

1. **Find the story and verify claims.** Read the source (product, data, UI,
   docs), list each claim with its source, commit raw data to a data file, and
   audit it before filming (see [`references/truth.md`](references/truth.md)).
2. **Pick the register & visual metaphor:** *Scored showreel* (world + camera +
   music), *Cinematic UI* (rebuilt moving UI close-ups + foley), or *Story /
   metaphor* (concrete visual analogy).
3. **Write the beat sheet on a music timeline.** List each beat's time,
   picture, sound, and hold duration against [`references/craft.md`](references/craft.md).
4. **Scaffold from [`template/`](template/).** Put every event time in
   `src/cues.ts` (shared by scenes and `audio/score.ts`), compute all story
   numbers in `src/story.ts` from the data file, and make scenes pure functions
   of song time. Follow [`template/README.md`](template/README.md) to install
   deps and synthesize audio.
5. **Build the picture.** Show, don't tell: rebuild UI as moving parts instead
   of screenshots; use few-word type hits (never paragraphs/captions) and one
   orienting header per section.
6. **Score from the cues.** Every on-screen hit gets its cue sound, with
   digital silence before the break, mastered to −12 LUFS / ≤ −1 dBTP (see
   [`references/audio.md`](references/audio.md)).
7. **Review as a director, every cut** (full commands, critic prompt, receipts
   rule, and Acceptance Checklist live in
   [`references/review.md`](references/review.md)):
   - render key-frame stills (`npm run stills`), draft (`npm run draft`), and
     4 fps contact sheets (`npm run sheet -- out/draft.mp4 4`),
   - verify audio with `npm run measure` (exits non-zero if loudness, peak, or
     gate silence fails),
   - run a **fresh-eyes single-critic check** via an isolated subagent (if
     isolated subagents are unavailable, emit the critic prompt from
     `references/review.md` for a separate session; for multi-model or scored
     rounds, escalate to [`council`](../council/SKILL.md) using the pack below).
8. **Ship** *(when all checks in `references/review.md` pass)*:
   - Render master (60 fps, H.264 CRF 16, 320k AAC, `yuv420p`), save cover
     still, and report output file paths.
   - Commit the package with renders/generated audio ignored and a README
     listing commands, timing principle, and claim sources.
   - State explicitly in the handoff that audio was verified by measurement,
     not by ear. Never publish/post without approval.

## Core Rules *(details live in `references/`)*

- **Timing & pacing:** follow the hold table in
  [`references/craft.md`](references/craft.md); outgoing text clears before
  incoming text enters; any static shot > 2 s needs a reason; establish a
  pattern, drop to silence, then break it.
- **Hook, legibility & safe zones:** hook carries subject signal in 2 s, works
  at frame 0 as the thumbnail, and pays off before the end. For vertical
  1080×1920 shorts, follow the text floors (≥ 30 px min, ≥ 44 px body, 90–200 px
  hits) and safe zones in [`references/short-form.md`](references/short-form.md).
- **Truth & restraint:** compute every number from the data file; every hit
  must be true of its frame; narrow the headline instead of adding fine print;
  keep methodology/sources in the package README, not on screen. For financial
  or regulated subjects, make no picks/predictions and place any single
  disclaimer on the end card only.
- **Originality & variant isolation:** never recreate a specific film, show, or
  game. Give each style variant its own entry point/cues/score
  (`src/<variant>/`) and select episodes via `REMOTION_STORY`.
- **Showreel bar:** redesign any shot that slips into an animated slide deck,
  paragraph reading, identical springs, flat lighting, or motion deaf to music.

## References

- [`references/craft.md`](references/craft.md) — beat-sheet template, hold
  timing table, tension patterns, registers, typography, transitions.
- [`references/short-form.md`](references/short-form.md) — vertical 1080×1920
  specs, safe zones, hooks, covers, captions.
- [`references/review.md`](references/review.md) — director review loop,
  fresh-eyes critic prompt, receipts rule, and production Acceptance Checklist.
- [`references/audio.md`](references/audio.md) — voice library, cue arranging,
  silence gates, mastering, and measurement.
- [`references/truth.md`](references/truth.md) — committed data files, claim
  audits, and framing rules.

## Council pack

Use with [`council`](../council/SKILL.md) for multi-agent critiques or
rubric-scored hill-climbing on a cut (whereas Step 7 runs a fast single-critic
check).

- **Mode:** `both`
- **Artifact & gates:** playable `out/draft.mp4`, key-frame stills
  (`npm run stills`), 4 fps contact sheets (`npm run sheet`), `npm run measure`
  output, beat sheet, and committed data/claims sources. Gate: stills, draft,
  and contact sheets render cleanly and `npm run measure` exits `0` (loudness
  within −12 ± 1.5 LUFS, peak ≤ −0.9 dBTP, gates silent).
- **Reference & anchor:** *(for `hill-climb`)* compare against 1–2 benchmark
  motion-graphics cuts or prior best episodes. `10` = showreel-worthy idea,
  crisp human pacing, verified claims, lock-tight audio cues; `7` = watchable
  and accurate but flat transitions or uneven holds; `5` = reads like an
  animated slide deck or rushed timing; `<5` = unreadable text, safe-zone
  clipping, unverified claims, or broken audio sync.
- **Rubric:** core idea & hook-to-payoff arc, human timing & pacing, visual
  craft & showreel bar, legibility & safe zones, claim/data truth, and audio
  cue lock.
- **Perspectives:**
  1. **Director (Pacing & Showreel Craft)** — Evaluates tension/release curve,
     hold budgets, visual variety, depth/motion craft, and whether shots slide
     into an animated slide deck.
  2. **Cold Viewer (Hook & Legibility)** — Views draft/contact sheets blind
     without the plan; flags weak 2 s hooks, unreadable mobile text, safe-zone
     collisions, and unclear narrative flow.
  3. **Truth & Audio Receipts Auditor** — Cross-checks every on-screen number
     and headline against the committed data file and audits measured LUFS,
     cue onsets, and silence-before-break receipts.
- **Fix handoffs:** revise scenes, cues, and score with `video` and re-run
  `stills`, `draft`, `sheet`, and `measure` before the next round.

## Provenance

Adapted from [`dzhng/skills`](https://github.com/dzhng/skills) at `c363ed3`
(MIT, see [`LICENSE`](LICENSE)) via [`rusenask/skills`](https://github.com/rusenask/skills/tree/b3954ae/video)
at `b3954ae`. Changes in this repo: added Mode exits, runtime prerequisites,
`measure.ts` non-zero gate exit codes, `## Council pack` wiring, sibling-skill
routing boundaries, and tightened `SKILL.md` / `references/review.md` parity.
