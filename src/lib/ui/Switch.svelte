<!-- On or off, with a title and a line (components.md section 4). A switch saves at once through the Command machine:
     while it saves it shows Saving, and when it didn't save it goes back and says so. -->
<script lang="ts">
  import { Switch } from "bits-ui";
  import Spinner from "./Spinner.svelte";
  import { words } from "../words/en.ts";

  let {
    checked = $bindable(),
    title,
    line,
    state = "rest",
    onchange,
  }: { checked: boolean; title: string; line?: string; state?: "rest" | "saving" | "failed"; onchange?: (on: boolean) => void } = $props();
</script>

<div class="row" data-state={state === "rest" ? (checked ? "on" : "off") : state}>
  <span class="words">
    <b>{title}</b>
    {#if state === "failed"}<small class="bad">{words.common.didntSave}</small>{:else if line}<small>{line}</small>{/if}
  </span>
  {#if state === "saving"}<Spinner />{/if}
  <Switch.Root bind:checked onCheckedChange={(on) => onchange?.(on)} disabled={state === "saving"} class="rk-switch" aria-label={title}>
    <Switch.Thumb class="rk-thumb" />
  </Switch.Root>
</div>

<style>
  .row { display: flex; align-items: center; gap: var(--space-3); min-height: var(--target); }
  .words { flex: 1; display: grid; gap: var(--space-1); font: var(--weight-strong) var(--text-md) / var(--line-tight) var(--font-text); }
  small { font-weight: var(--weight-text); color: var(--sage); }
  .bad { color: var(--coral); }
  :global(.rk-switch) { position: relative; flex: none; width: var(--target); height: calc(var(--target) * 0.58); border: 0; border-radius: var(--radius-button); background: var(--felt-deep); cursor: pointer; }
  :global(.rk-switch[data-state="checked"]) { background: var(--pay); }
  :global(.rk-thumb) { position: absolute; top: 12%; left: 8%; width: 44%; height: 76%; border-radius: var(--radius-round); background: var(--chalk); transition: left var(--move-quick) var(--move-ease); }
  :global(.rk-switch[data-state="checked"] .rk-thumb) { left: 48%; }
</style>
