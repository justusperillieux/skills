// Masters a raw mix in public/ to -12 LUFS and at most -1 dBTP with a
// two-pass loudnorm, then prints the measured result. Checked by measurement,
// not by ear. Adapted from dzhng/skills `video` (MIT, Copyright (c) 2026
// David Zhang).
//   node audio/master.ts [raw.wav] [soundtrack.wav]   (relative to public/)
import { execFileSync, spawnSync } from "node:child_process";

const [rawName = "raw.wav", outName = "soundtrack.wav"] = process.argv.slice(2);
const raw = new URL(`../public/${rawName}`, import.meta.url).pathname;
const out = new URL(`../public/${outName}`, import.meta.url).pathname;
// Linear loudnorm can land a few tenths over its peak target, so aim at
// -1.5 dBTP to finish at or under -1.
const target = "I=-12:TP=-1.5:LRA=9";

const ffmpegStderr = (args: string[]) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8" }).stderr;

const pass1 = ffmpegStderr(["-i", raw, "-af", `loudnorm=${target}:print_format=json`, "-f", "null", "-"]);
const json = pass1.slice(pass1.lastIndexOf("{"));
const m = JSON.parse(json.slice(0, json.indexOf("}") + 1));
const pass2 = `loudnorm=${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
execFileSync("ffmpeg", ["-hide_banner", "-y", "-loglevel", "error", "-i", raw, "-af", pass2, "-ar", "48000", "-c:a", "pcm_s24le", out]);

const summary = ffmpegStderr(["-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"]);
console.log(summary.slice(summary.lastIndexOf("Summary:")));
