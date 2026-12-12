// Upload: a file going up (components.md section 9). The refusal's reason (tooLong, tooShort, tooBig, cantOpen,
// noIndex) rides beside the state.
import { define } from "./machine.ts";

export const upload = define("none", {
  none: { pick: "picking" },
  picking: { cancel: "none", picked: "going", refuse: "refused" },
  refused: { pick: "picking" },
  going: { stop: "none", up: "up", failed: "failed" },
  up: {},
  failed: { retry: "going" },
});

export type UploadState = keyof typeof upload.table;
