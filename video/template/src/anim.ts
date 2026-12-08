// Motion primitives driven by absolute song seconds, so cue values stay
// literal in the scenes. Easing, spring and shake adapted from dzhng/skills
// (MIT, Copyright (c) 2026 David Zhang).
import { IMPACTS } from "./cues.ts";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (s: number, a: number, b: number) => clamp((s - a) / (b - a));
export const outCubic = (t: number) => 1 - (1 - clamp(t)) ** 3;
export const inCubic = (t: number) => clamp(t) ** 3;
export const outExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * clamp(t)));
export const inOutCubic = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};
export const outBack = (t: number, k = 1.8) => {
  t = clamp(t);
  return 1 + (k + 1) * (t - 1) ** 3 + k * (t - 1) ** 2;
};

// Damped spring from 0 to 1 starting at `start`; overshoots by design.
export function spring(s: number, start: number, freq = 2.4, damp = 0.32) {
  const t = s - start;
  if (t <= 0) return 0;
  const w = 2 * Math.PI * freq;
  const wd = w * Math.sqrt(1 - damp * damp);
  return 1 - Math.exp(-damp * w * t) * (Math.cos(wd * t) + ((damp * w) / wd) * Math.sin(wd * t));
}

// 1 at `t`, decaying with time constant `tau`; 0 before.
export const pulse = (s: number, t: number, tau = 0.12) => (s >= t ? Math.exp(-(s - t) / tau) : 0);

// Deterministic hash noise in [0, 1). Never Math.random(): frames render in
// parallel and out of order, so randomness must be a function of an index.
export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Screen shake summed over recent impacts, in px.
export function shake(s: number) {
  let x = 0, y = 0, r = 0;
  for (const [t, a] of IMPACTS) {
    const d = s - t;
    if (d < 0 || d > 0.7) continue;
    const e = a * Math.exp(-d / 0.13);
    x += Math.sin(d * 91 + t) * 22 * e;
    y += Math.cos(d * 77 + t * 3) * 18 * e;
    r += Math.sin(d * 53 + t) * 0.6 * e;
  }
  return { x, y, r };
}

// Flash strength over recent impacts, 0..1.
export const flash = (s: number) => Math.min(1, IMPACTS.reduce((a, [t, k]) => a + pulse(s, t, 0.09) * k * 0.35, 0));
