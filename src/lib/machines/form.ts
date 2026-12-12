// Form: a card or page with fields (components.md section 9).
import { define } from "./machine.ts";

export const form = define("blank", {
  blank: { type: "typing" },
  typing: { clear: "blank", complete: "ready" },
  ready: { incomplete: "typing", send: "sending" },
  // `wrong` goes back to ready with a FieldError that names the field and the reason.
  sending: { yes: "saved", wrong: "ready", offline: "noConnection", locked: "locked" },
  saved: {},
  noConnection: { retry: "sending" },
  locked: {},
});

export type FormState = keyof typeof form.table;
