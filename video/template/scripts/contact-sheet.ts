// Tiles a render into contact sheets: `fps` frames per second, 8 columns × 2
// rows per sheet. At 2 fps a sheet is 8 s of film; at 4 fps, 4 s.
//   node scripts/contact-sheet.ts out/draft.mp4 [fps]
import { execFileSync } from "node:child_process";
import { basename, extname } from "node:path";

const input = process.argv[2] ?? "out/draft.mp4";
const fps = process.argv[3] ?? "2";
const name = basename(input, extname(input));
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", input, "-vf", `fps=${fps},scale=270:-1,tile=8x2:padding=4:color=gray`, `out/${name}-sheet_%02d.png`], { stdio: "inherit" });
console.log(`wrote out/${name}-sheet_*.png (${fps} fps; sheet n starts at ${16 / Number(fps)}·(n−1) s)`);
