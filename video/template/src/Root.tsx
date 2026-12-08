import React from "react";
import { Composition } from "remotion";
import { DURATION, FPS } from "./cues.ts";
import { Film } from "./Film.tsx";
import { H, W } from "./theme.ts";

// One composition per film. A style variant gets its own entry point, cue
// sheet and score (src/<variant>/index.ts) so parallel work never collides.
export const Root: React.FC = () => (
  <Composition id="Film" component={Film} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={W} height={H} defaultProps={{ withAudio: true }} />
);
