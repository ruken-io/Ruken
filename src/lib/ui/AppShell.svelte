<!-- The page behind everything (components.md section 2): a clip or a game edge to edge (`over-clip`), or a solid felt
     page that scrolls (`solid`). A maker's page sets its own colours, which the blocks inside read as --pg-*. -->
<script module lang="ts">
export interface MakerColours {
  bg: string;
  card: string;
  text: string;
  soft: string;
  accent: string;
  main: string;
}
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    look = "solid",
    colours,
    behind,
    children,
  }: { look?: "over-clip" | "solid"; colours?: MakerColours; behind?: Snippet; children: Snippet } = $props();

  const style = $derived(
    colours
      ? `--pg-bg: ${colours.bg}; --pg-card: ${colours.card}; --pg-text: ${colours.text}; --pg-soft: ${colours.soft}; --pg-accent: ${colours.accent}; --pg-main: ${colours.main};`
      : undefined,
  );
</script>

<div class="shell {look}" class:maker={colours !== undefined} data-state={look} {style}>
  {#if behind}<div class="behind">{@render behind()}</div>{/if}
  <div class="front">{@render children()}</div>
</div>

<style>
  .shell { position: relative; min-height: 100vh; color: var(--pg-text); }
  .solid { background: var(--pg-bg); overflow-x: hidden; }
  .over-clip { height: 100vh; overflow: hidden; background: var(--felt-deep); }
  .behind { position: absolute; inset: 0; }
  .front { position: relative; min-height: 100%; }
  .maker { --felt: var(--pg-bg); --felt-raised: var(--pg-card); --pay: var(--pg-main); --pay-light: var(--pg-accent); --sage: var(--pg-soft); }
</style>
