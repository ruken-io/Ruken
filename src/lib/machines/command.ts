// Command: anything that saves (components.md section 9; spec section 11, "Command, with an idempotency key").
import { define } from "./machine.ts";
import { WAIT_BUDGET_MS, realClock, type Clock } from "./budget.ts";

export const command = define("idle", {
  idle: { signedOut: "askSignIn", tap: "sending" },
  askSignIn: { close: "idle" },
  sending: { yes: "done", no: "failed" },
  failed: { retry: "sending" },
  done: { settle: "idle", undo: "undoing" },
  undoing: { yes: "idle", no: "undoFailed" },
  // An undo that did not go through says so with Try again; when its Toast leaves, the save stands.
  undoFailed: { retry: "undoing", settle: "done" },
});

export type CommandState = keyof typeof command.table;

export interface CommandOptions {
  /** Makes the id the server uses to ignore a repeat of the same save. */
  newId?: () => string;
  /** Whether there is an account; a signed-out tap asks to sign in first (the one guard, map README). */
  signedIn?: () => boolean;
  /** The clock the wait budget runs on (tests inject one). */
  clock?: Clock;
  /** How long a save may go unanswered before it is failed (spec section 9: no spinner without an end). */
  budget?: number;
}

/**
 * Runs a save through the Command machine. The id is made once per tap and kept through Try again, so the server
 * never saves it twice. The screen moves to done only on the server's yes, and to failed when no answer comes within
 * the wait budget. After `leave` (the screen has gone) the save still finishes on the server, but nothing is told to
 * the gone screen; `pendingId` keeps the id for its answer.
 */
export function startCommand(send: (id: string) => Promise<boolean>, options: CommandOptions = {}) {
  const machine = command.create();
  const newId = options.newId ?? (() => crypto.randomUUID());
  const clock = options.clock ?? realClock;
  const budget = options.budget ?? WAIT_BUDGET_MS;
  let id: string | null = null;
  let left = false;
  let attempt = 0;
  let timer: unknown = null;

  // Each try has its own number: an answer, or the budget running out, counts only for the try still waiting. The id
  // stays the same through Try again, so the server saves once however many tries reach it.
  function go(): void {
    const mine = id as string;
    const now = ++attempt;
    timer = clock.setTimeout(() => answer(now, mine, false), budget);
    send(mine).then(
      (yes) => answer(now, mine, yes),
      () => answer(now, mine, false),
    );
  }

  function answer(now: number, mine: string, yes: boolean): void {
    if (left || now !== attempt || mine !== id || machine.state !== "sending") return;
    clock.clearTimeout(timer);
    machine.send(yes ? "yes" : "no");
  }

  return {
    machine,
    get pendingId() {
      return id;
    },
    tap(): void {
      if (options.signedIn !== undefined && !options.signedIn()) {
        machine.send("signedOut");
        return;
      }
      id = newId();
      machine.send("tap");
      go();
    },
    retry(): void {
      machine.send("retry");
      go();
    },
    leave(): void {
      left = true;
      clock.clearTimeout(timer);
    },
  };
}
