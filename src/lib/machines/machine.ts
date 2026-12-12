// The one small state machine every shared machine is made of (spec section 11, "State machine"): a table of the
// arrows each state may take, nothing else. A move the table lacks throws, so a screen can never reach a state its
// drawing does not have. Screens follow it through `subscribe` (Svelte's store contract) and write `state` on their
// root as `data-state`, which tests wait on.

/** For each state, the events it answers and where each one goes. */
export type Table<S extends string, E extends string> = { readonly [state in S]: Partial<Record<E, S>> };

export interface Machine<S extends string, E extends string> {
  readonly state: S;
  /** Takes the arrow `event` from where the machine is, and says where it went. Throws on an arrow not drawn. */
  send(event: E): S;
  /** Whether `event` is an arrow from where the machine is. */
  can(event: E): boolean;
  subscribe(run: (state: S) => void): () => void;
}

export function createMachine<S extends string, E extends string>(table: Table<S, E>, start: S): Machine<S, E> {
  let state = start;
  const watchers = new Set<(state: S) => void>();
  return {
    get state() {
      return state;
    },
    can(event) {
      return table[state][event] !== undefined;
    },
    send(event) {
      const next = table[state][event];
      if (next === undefined) throw new Error(`No arrow "${event}" from "${state}"`);
      state = next;
      for (const run of watchers) run(state);
      return state;
    },
    subscribe(run) {
      watchers.add(run);
      run(state);
      return () => watchers.delete(run);
    },
  };
}

/** A machine's table and its starting state, so a page can make one and a test can read its drawing. */
export function define<S extends string, E extends string>(start: S, table: Table<S, E>) {
  return { start, table, create: (from: S = start) => createMachine(table, from) };
}
