// The one wait budget (spec section 8): how long anything may load or save before it says it failed and offers Try
// again. Screens and tests read it from here only.
export const WAIT_BUDGET_MS = 10_000;

/** The two clock calls the machines use, so tests can move time by hand. */
export interface Clock {
  setTimeout(run: () => void, ms: number): unknown;
  clearTimeout(id: unknown): void;
}

export const realClock: Clock = {
  setTimeout: (run, ms) => globalThis.setTimeout(run, ms),
  clearTimeout: (id) => globalThis.clearTimeout(id as ReturnType<typeof setTimeout>),
};
