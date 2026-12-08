// What the film says, derived from the data file. Every number on screen is
// computed here, never typed into a scene. For a series, keep one entry per
// subject and pick it with an env var (REMOTION_STORY), so one bundle renders
// every episode.
import { DATA } from "../data/example.ts";

export const LABEL = DATA.label;
export const VALUES = DATA.values;
export const PATTERN = VALUES.slice(0, -1);
export const PEAK = VALUES[VALUES.length - 1];
export const BASE = PATTERN.reduce((a, b) => a + b, 0) / PATTERN.length;
// Floored, so the headline never overstates the move.
export const MULTIPLE = Math.floor(PEAK / BASE);

// Few-word hits. Each must be true of the frame it lands on: check the values
// on screen at that cue before writing one.
export const HOOK = `What happened in week ${VALUES.length}?`;
export const HIT = "Steady.";
export const ANSWER = DATA.answer;
export const BRAND = DATA.brand;
export const URL = DATA.url;
