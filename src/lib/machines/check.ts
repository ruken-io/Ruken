// Check: anything waiting for a person or the AI to pass it (components.md section 9). The same machine on both sides:
// Studio shows it, the staff portal moves it.
import { define } from "./machine.ts";

export const check = define("draft", {
  draft: { send: "waiting" },
  waiting: { pass: "live", fixes: "sentBack", refuse: "refused" },
  sentBack: { send: "waiting", appeal: "appealAsked" },
  refused: { appeal: "appealAsked" },
  appealAsked: { pass: "live", refuse: "refused" },
  live: { hold: "held", takeOff: "off" },
  held: { putBack: "live" },
  off: {},
});

export type CheckState = keyof typeof check.table;
