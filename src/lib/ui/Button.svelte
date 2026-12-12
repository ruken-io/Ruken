<!-- The one button (components.md section 4). Main is solid blue on a page and glass blue over a clip; quiet is raised
     felt; plain is words only; link is a link's look; danger is red. Busy shows the spinner and its "-ing" word, failed
     says Try again. Reference: Game Pass (one big obvious main action). -->
<script lang="ts">
  import type { Snippet } from "svelte";
  import Spinner from "./Spinner.svelte";
  import { words } from "../words/en.ts";

  type Variant = "main" | "quiet" | "plain" | "link" | "danger";
  type State = "rest" | "busy" | "failed" | "disabled";

  let {
    variant = "main",
    state = "rest",
    busyWord = words.common.sending,
    overClip = false,
    wide = false,
    onclick,
    children,
    ...rest
  }: {
    variant?: Variant;
    state?: State;
    busyWord?: string;
    overClip?: boolean;
    wide?: boolean;
    onclick?: (event: MouseEvent) => void;
    children: Snippet;
    [key: string]: unknown;
  } = $props();

  const off = $derived(state === "busy" || state === "disabled");
</script>

  <button
    class="button {variant}"
    class:glass={overClip}
    class:wide
    type="button"
    data-state={state}
    disabled={state === "disabled"}
    aria-disabled={off}
    aria-busy={state === "busy"}
    onclick={(event) => {
      if (!off) onclick?.(event);
    }}
    {...rest}
  >
    {#if state === "busy"}
      <Spinner />{busyWord}
    {:else if state === "failed"}
      {words.common.tryAgain}
    {:else}
      {@render children()}
    {/if}
  </button>

<style>
  .button {
    display: inline-flex; align-items: center; justify-content: center; gap: var(--space-3);
    min-height: var(--target); padding: 0 var(--space-6); border: 0; border-radius: var(--radius-button);
    font: var(--weight-strong) var(--text-lg) / 1 var(--font-text); color: var(--chalk); text-decoration: none;
    cursor: pointer; transition: transform var(--move-press) var(--move-ease), background var(--move-quick);
  }
  .button:active:not([aria-disabled="true"]) { transform: scale(var(--press-scale)); }
  .wide { width: 100%; }
  .main { background: var(--pay); }
  .quiet { background: var(--felt-raised); }
  .plain { background: none; padding: 0 var(--space-4); }
  .link { background: none; padding: 0 var(--space-2); color: var(--pay-light); text-decoration: underline; text-underline-offset: var(--space-1); min-height: var(--target-small); }
  .danger { background: var(--pip); }
  [data-state="disabled"] { opacity: 0.45; cursor: not-allowed; }
  [data-state="busy"] { cursor: progress; }
  [data-state="failed"] { box-shadow: inset 0 0 0 var(--line) var(--coral); }
</style>
