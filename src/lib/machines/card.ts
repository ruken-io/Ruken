// Card: the one thing that opens over a page (components.md section 3). Cards stack by Back, never on top of each
// other, and a card holding typed words asks Leave without saving? before it closes.
import { define } from "./machine.ts";

export const card = define("closed", {
  closed: { open: "open" },
  open: { step: "stacked", close: "closing", closeWithWords: "asking" },
  stacked: { back: "open", close: "closing", closeWithWords: "asking" },
  asking: { leave: "closing", stay: "open" },
  closing: { gone: "closed" },
});

export type CardState = keyof typeof card.table;
