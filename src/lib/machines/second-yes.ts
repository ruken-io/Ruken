// Second yes: a thing two people must agree (components.md section 9). With one owner and nobody else, `alone` records
// the owner's one yes as "done alone".
import { define } from "./machine.ts";

export const secondYes = define("drafted", {
  drafted: { ask: "asked", alone: "done" },
  asked: { remind: "asked", takeBack: "drafted", yes: "yes", no: "no" },
  yes: { finish: "done" },
  no: {},
  done: {},
});

export type SecondYesState = keyof typeof secondYes.table;
