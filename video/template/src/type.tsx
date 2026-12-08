// Type as design: few-word hits that rise per word and leave upward. Never
// captions, never paragraphs.
import React from "react";
import { inOutCubic, outExpo, prog } from "./anim.ts";
import { C, SANS } from "./theme.ts";

// Shrinks a line that would run past the text column. Inter Black is ~0.53 em
// per character; long lines wrap at spaces into at most `lines` lines first.
export const fit = (text: string, base: number, column = 940, lines = 1) => {
  const longest = lines === 1 ? text.length : Math.max(...wrap(text, lines).map((l) => l.length));
  return Math.min(base, Math.floor(column / (longest * 0.53)));
};

// Wrap into at most `n` lines, minimising the longest line (balanced, so a
// two-line hook never strands one word on top).
export const wrap = (text: string, n: number): string[] => {
  const words = text.split(" ");
  if (n <= 1 || words.length < 2) return [text];
  let best: string[] = [text];
  for (let i = 1; i < words.length; i++) {
    const head = words.slice(0, i).join(" ");
    const rest = wrap(words.slice(i).join(" "), n - 1);
    const cand = [head, ...rest];
    if (Math.max(...cand.map((l) => l.length)) < Math.max(...best.map((l) => l.length))) best = cand;
  }
  return best;
};

type WordsProps = {
  text: string;
  s: number;
  at: number; // first word lands
  out: number; // the whole line starts to leave
  top: number;
  size: number;
  stagger?: number; // per word; 0 shows the line complete at `at`
  lines?: number;
  color?: string;
};

// Outgoing lines leave over 0.4 s: start the next line's `at` after `out + 0.4`
// so two lines never overlap.
export const Words: React.FC<WordsProps> = ({ text, s, at, out, top, size, stagger = 0.18, lines = 1, color = C.fg }) => {
  if (s < at - 0.001 || s > out + 0.45) return null;
  const leave = inOutCubic(prog(s, out, out + 0.4));
  let i = 0;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: 1 - leave, transform: `translateY(${-leave * 70}px)`, filter: `blur(${leave * 8}px)` }}>
      {wrap(text, lines).map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", gap: size * 0.26, lineHeight: 1.08 }}>
          {line.split(" ").map((w) => {
            const t0 = at + i++ * stagger;
            const k = stagger === 0 ? 1 : outExpo(prog(s, t0, t0 + 0.45));
            return (
              <span key={w + i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.035, color, opacity: k, transform: `translateY(${(1 - k) * 60}px)`, display: "inline-block" }}>
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
