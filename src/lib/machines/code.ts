// Code: a texted code (components.md section 9). "Wait 30 seconds" before another code is a timer beside the machine.
import { define } from "./machine.ts";

export const code = define("waiting", {
  waiting: { check: "checking", resend: "resent" },
  checking: { right: "right", wrong: "wrong", tooOld: "tooOld", tooMany: "tooMany" },
  right: {},
  wrong: { check: "checking", resend: "resent" },
  tooOld: { resend: "resent" },
  tooMany: {},
  resent: { check: "checking" },
});

export type CodeState = keyof typeof code.table;
