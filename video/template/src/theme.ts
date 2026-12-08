import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// Await this behind delayRender before the first frame, or early frames
// render in a fallback font.
export const fontsReady = Promise.all([
  loadInter("normal", { weights: ["500", "700", "900"], subsets: ["latin"] }).waitUntilDone(),
  loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] }).waitUntilDone(),
]);

// Take colors from the product being shown, not from taste.
export const C = {
  bg: "#0a0a0a",
  bgDeep: "#030303",
  card: "#171717",
  border: "#2b2b2b",
  fg: "#f5f5f5",
  muted: "#8a8a8a",
  accent: "#34d399",
  hot: "#f87171",
};

export const SANS = "Inter, system-ui, sans-serif";
export const MONO = "'JetBrains Mono', Menlo, monospace";

// Vertical, for TikTok / Reels / Shorts. Safe zones: keep anything important
// out of the bottom 380 px (captions, buttons), the right 120 px (the action
// rail) and the top 250 px (tabs, search).
export const W = 1080;
export const H = 1920;
export const SAFE = { top: 250, bottom: H - 380, left: 60, right: W - 120 };
