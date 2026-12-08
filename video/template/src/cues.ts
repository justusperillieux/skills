// The one timing source. The scenes and audio/score.ts both read it, so every
// hit on screen lands on a hit in the mix. Times are song seconds; the video
// adds PREROLL in front, and the pre-roll shows exactly the song-time-0 frame.
//
// The example film: a hook that asks a question, a steady pattern (one bar per
// beat), a hard stop to silence, the break (the outlier bar and the multiple),
// the answer, the mark. Replace the sections and cues with your own beat sheet.

export const BPM = 120;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const PREROLL = 0.3;
export const FPS = 60;
export const SONG_END = 12;
export const DURATION = PREROLL + SONG_END;

export const range = (start: number, step: number, n: number) => Array.from({ length: n }, (_, i) => start + i * step);

export const SECTIONS = {
  hook: [0, 2],
  pattern: [2, 6],
  brk: [6, 6.5],
  release: [6.5, 10],
  lockup: [10, SONG_END],
} as const;

export const CUE = {
  // The hook line is complete at frame 0 (it is the thumbnail) and leaves here.
  hookOut: 1.6,
  // The pattern: one bar per beat. Seven bars establish the vector.
  bars: range(2, BEAT, 7),
  hit: 3.5, // a few-word hit over the pattern, one word per half beat
  hitOut: 5.4,
  // The break: a hard gate to silence, then the outlier lands.
  gate: [6, 6.5] as const,
  drop: 6.5,
  multiple: 7.0, // the multiple slams in
  answer: 8.25, // the hook's question gets its answer
  answerOut: 9.7,
  lockup: 10,
  lockUrl: 10.4,
};

// Impacts drive screen shake and flashes (anim.ts) and big hits in the score.
export const IMPACTS: [number, number][] = [
  [CUE.drop, 1.2],
  [CUE.multiple, 1.0],
  [CUE.lockup, 0.4],
];
