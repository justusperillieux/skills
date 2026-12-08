// Key-frame review without a full render: bundle once, render a still at each
// song-time second (third scale), and tile them into out/stills.png. A bundle
// reads REMOTION_* env vars at render time, so one bundle renders every
// episode of a series: REMOTION_STORY=X node scripts/stills.ts ...
//   node scripts/stills.ts [--comp Film] [--entry src/index.ts] [--no-bundle] 0 2.5 6.2 7.1
import { execFile, execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { promisify } from "node:util";
import { FPS, PREROLL } from "../src/cues.ts";

const run = promisify(execFile);
const args = process.argv.slice(2);
const opt = (name: string, def: string) => {
  const i = args.indexOf(name);
  return i < 0 ? def : args.splice(i, 2)[1];
};
const comp = opt("--comp", "Film");
const entry = opt("--entry", "src/index.ts");
const noBundle = args.includes("--no-bundle");
const seconds = args.filter((a) => !a.startsWith("--")).map(Number);
if (!seconds.length) throw new Error("usage: node scripts/stills.ts [--comp Film] 0 2.5 6.2");

if (!noBundle) execFileSync("npx", ["remotion", "bundle", entry, "--out-dir", "out/bundle", "--log=error"], { stdio: "inherit" });
rmSync("out/stills", { recursive: true, force: true });
mkdirSync("out/stills", { recursive: true });

const files: string[] = [];
const queue = seconds.map((s, i) => async () => {
  const file = `out/stills/${String(i).padStart(2, "0")}.png`;
  const frame = Math.round((s + PREROLL) * FPS);
  await run("npx", ["remotion", "still", "out/bundle", comp, file, `--frame=${frame}`, "--scale=0.34", "--log=error"]);
  files[i] = file;
});
// Four at a time keeps a laptop responsive.
for (let i = 0; i < queue.length; i += 4) await Promise.all(queue.slice(i, i + 4).map((f) => f()));

const inputs = files.flatMap((f) => ["-i", f]);
const filter = files.length > 1 ? `hstack=inputs=${files.length}` : "null";
execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", filter, "-frames:v", "1", "out/stills.png"]);
console.log(`out/stills.png ← ${seconds.join(", ")} s`);
