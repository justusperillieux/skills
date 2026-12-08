// The example film's score, arranged against the cue sheet: a dark pad and a
// tick per bar for the pattern, a riser into a hard gate to silence, an impact
// on the break, a full groove for the release, a resolving chord on the mark.
// Every on-screen event gets its sound at its cue. Writes public/raw.wav;
// master.ts loudnorms it.
import { BAR, BEAT, CUE, DURATION, PREROLL, SECTIONS, SONG_END } from "../src/cues.ts";
import { HOOK, HIT, ANSWER } from "../src/story.ts";
import { type Chord, createMix } from "./voices.ts";

const mix = createMix({ seconds: DURATION, offset: PREROLL });

// vi–IV–I–V in C: starts wistful, resolves bright.
const CHORDS: Chord[] = [
  { root: 45, notes: [57, 60, 64, 69] },
  { root: 41, notes: [57, 60, 65, 69] },
  { root: 48, notes: [60, 64, 67, 72] },
  { root: 43, notes: [59, 62, 67, 71] },
];
const chordAt = (s: number) => CHORDS[Math.floor(Math.max(0, s) / BAR) % 4];
const inRange = (s: number, [a, b]: readonly number[]) => s >= a && s < b;

// Hook: a low hit under the question, one pop per word of the line.
mix.impact(0, 0.5);
mix.subDrop(0, 0.6);
HOOK.split(" ").forEach((_, i) => mix.pop(0.02 + i * 0.02, 0.8 + i * 0.05, 0.4));

// Pattern: a heartbeat-steady bed; one tick + pluck per bar as it lands.
mix.pad(0, SECTIONS.brk[0], BAR, chordAt, (s) => 500 + 300 * Math.sin(s * 0.5) ** 2, () => 0.8);
CUE.bars.forEach((s, i) => {
  mix.tick(s, 1, 1);
  mix.pluck(s, chordAt(s).notes[i % 4] + 12, 0.25, 2500);
  if (i % 2 === 0) mix.kick(s, 0.5);
});
HIT.split(" ").forEach((_, i) => mix.pop(CUE.hit + i * 0.18, 1.1, 0.8));
// Into the break: a riser that the gate cuts off mid-breath.
mix.riser(CUE.bars[CUE.bars.length - 1] + BEAT, CUE.gate[1] + 0.2, 0.8);
// True silence: nothing plays in the gate. (A heartbeat or a breath can go on
// the post bus — mix.heartbeat / mix.air — if the silence needs a pulse.)
mix.gate(CUE.gate[0], CUE.gate[1]);

// The break: everything lands at once.
mix.impact(CUE.drop, 1);
mix.subDrop(CUE.drop, 1);
mix.whoosh(CUE.drop - 0.05, 0.4, 0.8);
mix.impact(CUE.multiple, 0.7);
for (const n of [72, 76, 79, 84]) mix.bell(CUE.multiple, n, 0.7);

// Release: four-on-the-floor, claps, hats, bass, arp, bright pad.
for (let s = SECTIONS.release[0]; s < SECTIONS.lockup[0] - 1e-6; s += BEAT) {
  const beat = Math.round((s - SECTIONS.release[0]) / BEAT) % 4;
  mix.kick(s);
  if (beat === 1 || beat === 3) mix.clap(s);
  mix.hat(s + BEAT / 2, beat === 3, 0.9);
  mix.bass(s, chordAt(s).root - 12 + (beat === 2 ? 12 : 0), BEAT * 0.9);
  const { notes } = chordAt(s);
  mix.pluck(s, notes[(beat * 2) % 4] + 12, 0.18, 4000, -0.3);
  mix.pluck(s + BEAT / 2, notes[(beat * 2 + 1) % 4] + 12, 0.15, 4000, 0.3);
}
mix.pad(SECTIONS.release[0], SECTIONS.lockup[0], BAR, chordAt, (s) => (inRange(s, SECTIONS.release) ? 2400 : 900), () => 1);
// The answer lands on its own hit, loud enough to cut through the groove.
mix.whoosh(CUE.answer - 0.35, 0.35, 0.8);
mix.impact(CUE.answer, 0.45);
for (const n of [79, 84]) mix.bell(CUE.answer, n, 0.9);
ANSWER.split(" ").forEach((_, i) => mix.pop(CUE.answer + i * 0.18, 1.2, 0.8));

// The mark: one resolving chord, then fade.
mix.impact(CUE.lockup, 0.4);
for (const n of [60, 64, 67, 72]) mix.bell(CUE.lockup, n + 12, 0.8);
mix.pad(CUE.lockup, SONG_END, BAR, () => CHORDS[2], () => 1400, () => 0.9);
mix.bell(CUE.lockUrl, 91, 1.2);
mix.pop(CUE.lockUrl, 1.3, 1);
mix.fadeOut(SONG_END - 1);

mix.write(new URL("../public/raw.wav", import.meta.url));
