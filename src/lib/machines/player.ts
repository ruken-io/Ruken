// Player: a clip, a video or a song (components.md section 9). `muted` is a flag beside it, off until the first tap on
// Sound (owner card, 2026-12-04 22:10 UTC).
import { define } from "./machine.ts";

export const player = define("loading", {
  loading: { play: "playing", stall: "stalled" },
  playing: { pause: "paused", end: "ended", stall: "stalled" },
  paused: { play: "playing" },
  ended: { again: "playing" },
  stalled: { play: "playing", fail: "failed" },
  failed: { retry: "loading" },
});

export type PlayerState = keyof typeof player.table;
