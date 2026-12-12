<!-- A picked picture with Smaller and Bigger (components.md section 5): the round frame shows what will be kept; drag
     to move it. The page passes the picture and gets the size and place back. -->
<script lang="ts">
  import Button from "./Button.svelte";
  import { words } from "../words/en.ts";

  let {
    src,
    size = $bindable(1),
    x = $bindable(0),
    y = $bindable(0),
  }: { src: string; size?: number; x?: number; y?: number } = $props();

  const STEP = 0.25;
  const MOST = 3;
  let from: { x: number; y: number; px: number; py: number } | undefined;
</script>

<div class="crop" data-state={size > 1 ? "bigger" : "rest"}>
  <div
    class="frame"
    role="img"
    aria-label={words.crop.label}
    onpointerdown={(event) => {
      from = { x, y, px: event.clientX, py: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onpointermove={(event) => {
      if (from === undefined) return;
      const across = event.currentTarget.clientWidth || 1;
      x = from.x + ((event.clientX - from.px) / across) * 100;
      y = from.y + ((event.clientY - from.py) / across) * 100;
    }}
    onpointerup={() => (from = undefined)}
  >
    <img {src} alt="" draggable="false" style="transform: translate({x}%, {y}%) scale({size})" />
  </div>
  <div class="row">
    <Button variant="quiet" disabled={size <= 1} onclick={() => (size = Math.max(1, size - STEP))}>{words.crop.smaller}</Button>
    <Button variant="quiet" disabled={size >= MOST} onclick={() => (size = Math.min(MOST, size + STEP))}>{words.crop.bigger}</Button>
  </div>
</div>

<style>
  .crop { display: grid; justify-items: center; gap: var(--space-4); width: 100%; }
  .frame { width: var(--crop-size); aspect-ratio: 1; overflow: hidden; border-radius: var(--radius-round); corner-shape: var(--corner-round); background: var(--felt-deep); box-shadow: 0 0 0 var(--ring-width) var(--chalk); touch-action: none; cursor: grab; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; transform-origin: center; user-select: none; }
  .row { display: flex; gap: var(--space-3); }
</style>
