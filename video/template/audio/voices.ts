// A small synth for scoring films in code: voices, buses, sidechain duck,
// reverb, gates and a 24-bit WAV writer. score.ts arranges these against the
// cue sheet; nothing here knows about a particular film.
// Voices and reverb adapted from dzhng/skills `video` (MIT, Copyright (c) 2026
// David Zhang).
import { writeFileSync } from "node:fs";

export type Voice = (i: number, t: number) => number;
// main: dry, unducked. duck: sidechained to the kicks (bass, pads, arps).
// post: added after gates and saturation, so it sounds inside a silence gate.
export type Bus = "main" | "duck" | "post";
type PlaceOpts = { gain?: number; pan?: number; send?: number; bus?: Bus };
export type Chord = { root: number; notes: number[] };

export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const saw = (ph: number) => 2 * (ph - Math.floor(ph + 0.5));
export const env = (t: number, a: number, d: number) => (t < a ? t / a : Math.exp(-(t - a) / d));

export function createMix({ seconds, offset = 0, sr = 48000 }: { seconds: number; offset?: number; sr?: number }) {
  const N = Math.ceil(seconds * sr);
  const bus = {
    main: [new Float32Array(N), new Float32Array(N)],
    duck: [new Float32Array(N), new Float32Array(N)],
    post: [new Float32Array(N), new Float32Array(N)],
    send: [new Float32Array(N), new Float32Array(N)],
  };
  const kicks: number[] = [];
  const gates: [number, number][] = [];
  let fadeFrom = Infinity;
  let seed = 7;
  const noise = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 31 - 1;
  };
  // Song seconds → sample index (the pre-roll offset is added here once).
  const at = (s: number) => Math.round((s + offset) * sr);

  function place(s: number, dur: number, fn: Voice, { gain = 1, pan = 0, send = 0, bus: b = "main" }: PlaceOpts = {}) {
    const start = at(s);
    const len = Math.round(dur * sr);
    const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
    const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
    const [L, R] = bus[b];
    const [SL, SR] = bus.send;
    for (let i = 0; i < len; i++) {
      const k = start + i;
      if (k < 0 || k >= N) continue;
      const v = fn(i, i / sr);
      L[k] += v * gl;
      R[k] += v * gr;
      SL[k] += v * gl * send;
      SR[k] += v * gr * send;
    }
  }

  // State-variable filter; call the returned function once per sample.
  function svf(mode: "lp" | "bp" | "hp", q = 0.7) {
    let low = 0, band = 0;
    return (x: number, cutoff: number) => {
      const f = 2 * Math.sin((Math.PI * Math.min(cutoff, sr / 6)) / sr);
      low += f * band;
      const high = x - low - band / q;
      band += f * high;
      return mode === "lp" ? low : mode === "bp" ? band : high;
    };
  }

  // ---------- drums ----------
  function kick(s: number, gain = 1) {
    kicks.push(s);
    place(s, 0.45, (_, t) => {
      const ph = 46 * t + 120 * 0.03 * (1 - Math.exp(-t / 0.03));
      const click = t < 0.004 ? noise() * (1 - t / 0.004) * 0.5 : 0;
      return Math.sin(2 * Math.PI * ph) * env(t, 0.001, 0.16) + click;
    }, { gain: 0.95 * gain });
  }
  function clap(s: number, gain = 1) {
    const bp = svf("bp", 1.2);
    place(s, 0.3, (_, t) => {
      const bursts = [0, 0.011, 0.022].reduce((a, o) => a + (t >= o ? Math.exp(-(t - o) / 0.006) : 0), 0);
      return bp(noise() * (bursts * 0.6 + Math.exp(-t / 0.09)), 1400) * 1.6;
    }, { gain: 0.5 * gain, send: 0.35 });
  }
  function hat(s: number, open = false, gain = 1, pan = 0) {
    const hp = svf("hp", 0.8);
    place(s, open ? 0.25 : 0.06, (_, t) => hp(noise(), 8000) * env(t, 0.0005, open ? 0.07 : 0.018), { gain: 0.2 * gain, pan });
  }
  // A low tom or frame drum: pitched body plus a skin slap.
  function tom(s: number, midi = 40, gain = 1) {
    const bp = svf("bp", 1.5);
    place(s, 0.6, (_, t) => {
      const f = hz(midi) * (1 + 0.6 * Math.exp(-t / 0.04));
      return Math.sin(2 * Math.PI * f * t) * env(t, 0.002, 0.18) + bp(noise(), 900) * env(t, 0.001, 0.03) * 0.6;
    }, { gain: 0.6 * gain, send: 0.3 });
  }

  // ---------- tonal ----------
  function bass(s: number, midi: number, dur: number, gain = 1) {
    const lp = svf("lp", 1.1);
    place(s, dur, (_, t) => {
      const f = hz(midi);
      const v = saw(f * t) + 0.6 * Math.sin(2 * Math.PI * f * 0.5 * t);
      return lp(v, 180 + 1400 * Math.exp(-t / 0.08)) * env(t, 0.004, dur * 0.6);
    }, { gain: 0.34 * gain, bus: "duck" });
  }
  // A detuned-saw pad over [s0, s1), one chord per bar from `chordAt`.
  function pad(s0: number, s1: number, bar: number, chordAt: (s: number) => Chord, cutoffAt: (s: number) => number = () => 1200, gainAt: (s: number) => number = () => 1) {
    for (let b = Math.floor(s0 / bar); b * bar < s1; b++) {
      const s = Math.max(s0, b * bar);
      const e = Math.min(s1, (b + 1) * bar);
      const { notes } = chordAt(s);
      const lp = svf("lp", 0.9);
      const len = e - s;
      place(s, len, (_, t) => {
        let v = 0;
        for (const n of notes) for (const d of [-0.12, 0, 0.11]) v += saw(hz(n + d) * t + d);
        const edge = Math.min(1, t / 0.02, (len - t) / 0.02);
        return (lp(v, cutoffAt(s + t)) * edge * gainAt(s + t)) / 12;
      }, { send: 0.5, bus: "duck" });
    }
  }
  function pluck(s: number, midi: number, gain = 0.3, bright = 4000, pan = 0) {
    const lp = svf("lp", 1.4);
    place(s, 0.3, (_, t) => {
      const f = hz(midi);
      const sq = Math.sign(Math.sin(2 * Math.PI * f * t)) * 0.6 + saw(f * 2.001 * t) * 0.4;
      return lp(sq, 300 + bright * Math.exp(-t / 0.05)) * env(t, 0.002, 0.09);
    }, { gain, pan, send: 0.4, bus: "duck" });
  }
  // Karplus–Strong string: lyre, harp, guitar-ish.
  function string(s: number, midi: number, gain = 1, pan = 0, decay = 0.996) {
    const period = Math.max(2, Math.round(sr / hz(midi)));
    const buf = Float32Array.from({ length: period }, () => noise());
    let idx = 0;
    place(s, 2.5, () => {
      const a = buf[idx], b = buf[(idx + 1) % period];
      const v = (a + b) * 0.5 * decay;
      buf[idx] = v;
      idx = (idx + 1) % period;
      return a;
    }, { gain: 0.35 * gain, pan, send: 0.5 });
  }
  function bell(s: number, midi: number, gain = 1, pan = 0) {
    place(s, 1.6, (_, t) => {
      const f = hz(midi);
      return (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t / 0.2) + 0.15 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t / 0.08)) * env(t, 0.002, 0.5);
    }, { gain: 0.16 * gain, pan, send: 0.6 });
  }

  // ---------- effects ----------
  function riser(s0: number, s1: number, gain = 1) {
    const bp = svf("bp", 2.5);
    const dur = s1 - s0;
    place(s0, dur, (_, t) => {
      const p = t / dur;
      return (bp(noise(), 400 + 9000 * p * p) * 1.3 + saw(hz(48 + 24 * p) * t * (1 + p)) * 0.25 * p) * p * p;
    }, { gain: 0.5 * gain, send: 0.3 });
  }
  function impact(s: number, gain = 1) {
    const lp = svf("lp", 0.7);
    place(s, 2.2, (_, t) => {
      const boom = Math.sin(2 * Math.PI * (30 * t + 60 * 0.12 * (1 - Math.exp(-t / 0.12)))) * env(t, 0.002, 0.5);
      const crash = lp(noise(), 2000 + 7000 * Math.exp(-t / 0.3)) * env(t, 0.001, 0.45);
      return boom * 0.9 + crash * 0.55;
    }, { gain: 0.7 * gain, send: 0.5 });
  }
  function subDrop(s: number, gain = 1) {
    place(s, 1.2, (_, t) => Math.sin(2 * Math.PI * (28 * t + 40 * 0.4 * (1 - Math.exp(-t / 0.4)))) * env(t, 0.005, 0.5), { gain: 0.6 * gain });
  }
  function whoosh(s: number, dur = 0.45, gain = 1, up = true) {
    const bp = svf("bp", 1.6);
    place(s, dur, (_, t) => {
      const p = t / dur;
      return bp(noise(), up ? 300 + 5000 * p * p : 5000 - 4700 * p) * Math.sin(Math.PI * Math.min(1, p)) ** 1.5;
    }, { gain: 0.45 * gain, send: 0.3 });
  }
  function pop(s: number, pitch = 1, gain = 1, pan = 0) {
    place(s, 0.09, (_, t) => Math.sin(2 * Math.PI * (500 + 700 * Math.exp(-t / 0.012)) * pitch * t) * env(t, 0.001, 0.025), { gain: 0.32 * gain, pan, send: 0.25 });
  }
  function tick(s: number, pitch = 1, gain = 1, pan = 0) {
    const bp = svf("bp", 3);
    place(s, 0.03, (_, t) => (bp(noise(), 3200 * pitch) * 2 + Math.sin(2 * Math.PI * 2600 * pitch * t) * 0.5) * env(t, 0.0005, 0.006), { gain: 0.26 * gain, pan });
  }
  function sparkle(s: number, midi = 100, gain = 1) {
    place(s, 0.6, (_, t) => (Math.sin(2 * Math.PI * hz(midi) * t) + 0.5 * Math.sin(2 * Math.PI * hz(midi + 7) * t)) * env(t, 0.002, 0.12), { gain: 0.1 * gain, pan: noise() * 0.8, send: 0.8 });
  }
  // Sounds that live inside a silence gate go on the post bus.
  function heartbeat(s: number, gain = 1) {
    place(s, 0.35, (_, t) => Math.sin(2 * Math.PI * (48 + 30 * Math.exp(-t / 0.05)) * t) * env(t, 0.003, 0.09), { gain: 0.7 * gain, bus: "post" });
  }
  function air(s: number, dur = 0.45, gain = 1) {
    const bp = svf("bp", 1.4);
    place(s, dur, (_, t) => bp(noise(), 600 + 6000 * (t / dur) ** 2) * (t / dur) ** 2, { gain: 0.5 * gain, bus: "post" });
  }

  // ---------- mixdown ----------
  function reverb(inp: Float32Array, spread: number) {
    const out = new Float32Array(N);
    const combs = [1557, 1617, 1491, 1422].map((d) => ({ d: d + spread, buf: new Float32Array(d + spread), i: 0, lp: 0 }));
    for (let k = 0; k < N; k++) {
      let acc = 0;
      for (const c of combs) {
        const y = c.buf[c.i];
        c.lp = y * 0.6 + c.lp * 0.4;
        c.buf[c.i] = inp[k] + c.lp * 0.8;
        c.i = (c.i + 1) % c.d;
        acc += y;
      }
      out[k] = acc * 0.25;
    }
    for (const d of [225, 556]) {
      const buf = new Float32Array(d);
      let i = 0;
      for (let k = 0; k < N; k++) {
        const b = buf[i];
        const y = -out[k] + b;
        buf[i] = out[k] + b * 0.5;
        i = (i + 1) % d;
        out[k] = y;
      }
    }
    return out;
  }

  // Sidechain envelope: the duck bus dips under every kick.
  function duckAt(k: number, sorted: number[]) {
    const s = k / sr - offset;
    let last = -1;
    for (const t of sorted) if (t <= s) last = t; else break;
    if (last < 0 || s - last > 0.4) return 1;
    return 1 - 0.7 * Math.exp(-(s - last) / 0.11);
  }

  function write(path: string | URL) {
    const sorted = [...kicks].sort((a, b) => a - b);
    const rvL = reverb(bus.send[0], 0), rvR = reverb(bus.send[1], 23);
    const gateIdx = gates.map(([a, b]) => [at(a), at(b)]);
    const fadeK = fadeFrom === Infinity ? N : at(fadeFrom);
    const L = new Float32Array(N), R = new Float32Array(N);
    for (let k = 0; k < N; k++) {
      const d = duckAt(k, sorted);
      const gate = gateIdx.some(([a, b]) => k >= a && k < b) ? 0 : 1;
      const fade = k > fadeK ? Math.max(0, 1 - (k - fadeK) / (N - fadeK)) : 1;
      L[k] = Math.tanh((bus.main[0][k] + bus.duck[0][k] * d + rvL[k] * 0.35) * 0.9) * gate * fade + bus.post[0][k];
      R[k] = Math.tanh((bus.main[1][k] + bus.duck[1][k] * d + rvR[k] * 0.35) * 0.9) * gate * fade + bus.post[1][k];
    }
    const bytes = 3;
    const buf = Buffer.alloc(44 + N * 2 * bytes);
    buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 2 * bytes, 4); buf.write("WAVE", 8);
    buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2 * bytes, 28); buf.writeUInt16LE(2 * bytes, 32); buf.writeUInt16LE(24, 34);
    buf.write("data", 36); buf.writeUInt32LE(N * 2 * bytes, 40);
    let o = 44;
    for (let k = 0; k < N; k++) for (const ch of [L, R]) {
      buf.writeIntLE(Math.round(Math.max(-1, Math.min(1, ch[k])) * 8388607), o, 3);
      o += 3;
    }
    writeFileSync(path, buf);
    console.log(`wrote ${String(path)} ${(N / sr).toFixed(2)}s`);
  }

  return {
    sr, place, svf, noise,
    kick, clap, hat, tom, bass, pad, pluck, string, bell,
    riser, impact, subDrop, whoosh, pop, tick, sparkle, heartbeat, air,
    // Hard gate to digital silence over [a, b) song seconds (post bus excepted).
    gate: (a: number, b: number) => void gates.push([a, b]),
    // Linear fade to silence from `s` to the end.
    fadeOut: (s: number) => void (fadeFrom = s),
    write,
  };
}
