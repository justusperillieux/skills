// The example film. Everything is a pure function of song time `s`; nothing
// reads frames or wall-clock time, so renders are deterministic and parallel.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { flash, inOutCubic, lerp, outBack, outExpo, prog, pulse, shake, spring } from "./anim.ts";
import { CUE, FPS, PREROLL, SECTIONS } from "./cues.ts";
import { ANSWER, BASE, BRAND, HIT, HOOK, LABEL, MULTIPLE, PATTERN, PEAK, URL, VALUES } from "./story.ts";
import { C, H, MONO, SANS, W, fontsReady } from "./theme.ts";
import { Words, fit } from "./type.tsx";

// Bars: one per value. The y-scale fits the pattern first, then rescales to
// the outlier on the drop, so the steady weeks collapse into stubs: the
// signature move, done by the data itself.
const X0 = 90, X1 = 990, BASELINE = 1400;
const SLOT = (X1 - X0) / VALUES.length;
const BAR_W = SLOT * 0.7;
const yScale = (s: number) => {
  const before = 480 / (Math.max(...PATTERN) * 1.15);
  const after = 860 / PEAK;
  return lerp(before, after, outExpo(prog(s, CUE.drop + 0.15, CUE.drop + 0.85)));
};

const Bars: React.FC<{ s: number }> = ({ s }) => {
  const k = yScale(s);
  const dim = s >= SECTIONS.lockup[0] ? 1 - 0.75 * prog(s, SECTIONS.lockup[0], SECTIONS.lockup[0] + 0.4) : 1;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: dim }}>
      <line x1={X0 - 20} x2={X1 + 20} y1={BASELINE} y2={BASELINE} stroke={C.border} strokeWidth={3} />
      {VALUES.map((v, i) => {
        const isPeak = i === VALUES.length - 1;
        const at = isPeak ? CUE.drop : CUE.bars[i];
        const grow = isPeak ? spring(s, at, 1.6, 0.55) : outBack(prog(s, at, at + 0.35));
        if (grow <= 0) return null;
        const h = v * k * grow;
        const x = X0 + i * SLOT + (SLOT - BAR_W) / 2;
        const hot = isPeak ? 1 : pulse(s, at, 0.18);
        const color = isPeak ? C.accent : C.fg;
        return (
          <g key={i}>
            {isPeak && <rect x={x - 18} y={BASELINE - h - 18} width={BAR_W + 36} height={h + 18} rx={18} fill={C.accent} opacity={0.12} />}
            <rect x={x} y={BASELINE - h} width={BAR_W} height={h} rx={10} fill={color} opacity={isPeak ? 1 : 0.55 + 0.45 * hot} />
            <text x={x + BAR_W / 2} y={BASELINE - h - 22} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={34} fill={isPeak ? C.accent : C.muted} opacity={Math.min(1, grow)}>
              {v}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// One orienting header for the whole piece: what the bars are.
const Header: React.FC<{ s: number }> = ({ s }) => {
  const k = outExpo(prog(s, SECTIONS.pattern[0] - 0.3, SECTIONS.pattern[0] + 0.2)) * (s >= SECTIONS.lockup[0] ? 0 : 1);
  return (
    <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 4, color: C.muted, opacity: k }}>
      {LABEL.toUpperCase()}
    </div>
  );
};

// The payoff: the multiple slams in, with the exact numbers under it.
const Multiple: React.FC<{ s: number }> = ({ s }) => {
  if (s < CUE.multiple || s > CUE.answer) return null;
  const k = outExpo(prog(s, CUE.multiple, CUE.multiple + 0.25));
  const leave = inOutCubic(prog(s, CUE.answer - 0.4, CUE.answer));
  return (
    <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", opacity: k * (1 - leave) }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 300, lineHeight: 1, letterSpacing: -12, color: C.accent, transform: `scale(${lerp(1.6, 1, k)})` }}>{MULTIPLE}×</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: C.fg, marginTop: 10 }}>
        {PEAK} vs. ~{Math.round(BASE)} a week
      </div>
    </div>
  );
};

const Lockup: React.FC<{ s: number }> = ({ s }) => {
  if (s < CUE.lockup) return null;
  const k = outExpo(prog(s, CUE.lockup, CUE.lockup + 0.5));
  const u = outExpo(prog(s, CUE.lockUrl, CUE.lockUrl + 0.4));
  return (
    <div style={{ position: "absolute", top: 820, width: "100%", textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, letterSpacing: 6, color: C.fg, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>{BRAND}</div>
      <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 40, color: C.accent, marginTop: 24, opacity: u }}>{URL}</div>
    </div>
  );
};

const Backdrop: React.FC<{ s: number }> = ({ s }) => {
  const off = (s * 18) % 60;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, #151515 0%, ${C.bg} 55%, ${C.bgDeep} 100%)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1.4px, transparent 1.6px)", backgroundSize: "60px 60px", backgroundPosition: `0px ${-off}px` }} />
    </AbsoluteFill>
  );
};

export const Film: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  // The pre-roll holds exactly the song-time-0 frame, so playback is
  // continuous from the thumbnail.
  const s = Math.max(0, frame / FPS - PREROLL);
  const [handle] = useState(() => delayRender("fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return null;

  const sh = shake(s);
  // The break: the picture dims while the score is gated to silence.
  const dark = 0.7 * prog(s, CUE.gate[0], CUE.gate[0] + 0.12) * (1 - prog(s, CUE.drop, CUE.drop + 0.05));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Backdrop s={s} />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}deg)` }}>
        <Header s={s} />
        <Bars s={s} />
        <Words text={HOOK} s={s} at={0} out={CUE.hookOut} top={560} size={fit(HOOK, 120, 940, 2)} lines={2} stagger={0} />
        <Words text={HIT} s={s} at={CUE.hit} out={CUE.hitOut} top={560} size={fit(HIT, 130)} />
        <Multiple s={s} />
        {/* Above the tall bar: after the drop the plot reaches y≈540. */}
        <Words text={ANSWER} s={s} at={CUE.answer} out={CUE.answerOut} top={390} size={fit(ANSWER, 116, 940, 2)} lines={2} color={C.accent} />
        <Lockup s={s} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: dark }} />
      <AbsoluteFill style={{ background: C.accent, opacity: flash(s) * 0.25, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
      {withAudio && <Audio src={staticFile("soundtrack.wav")} />}
    </AbsoluteFill>
  );
};
