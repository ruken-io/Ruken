// Command: anything that saves (components.md section 9; spec section 11, "Command, with an idempotency key").
import { define } from "./machine.ts";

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
}

/**
 * Runs a save through the Command machine. The id is made once per tap and kept through Try again, so the server
 * never saves it twice. The screen moves to done only on the server's yes. After `leave` (the screen has gone) the
 * save still finishes on the server, but nothing is told to the gone screen; `pendingId` keeps the id for its answer.
 */
export function startCommand(send: (id: string) => Promise<boolean>, options: CommandOptions = {}) {
  const machine = command.create();
  const newId = options.newId ?? (() => crypto.randomUUID());
  let id: string | null = null;
  let left = false;

  function go(): void {
    const mine = id as string;
    send(mine).then(
      (yes) => answer(mine, yes),
      () => answer(mine, false),
    );
  }

  function answer(mine: string, yes: boolean): void {
    if (left || mine !== id || machine.state !== "sending") return;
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
    },
  };
}
