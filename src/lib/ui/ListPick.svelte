<!-- One list of our own behind a button, never the device's (components.md section 5): BirthdayField's month, day and
     year, and TimePicker's hour, minute and AM or PM are each one of these. Built on Bits UI's Select, so keys and the
     gamepad move through it. Not a block of its own in the map: a part of those two. -->
<script lang="ts">
  import { Select } from "bits-ui";
  import Icon from "./Icon.svelte";

  let {
    label,
    choices,
    value = $bindable(""),
    onpick,
  }: {
    label: string;
    choices: { value: string; label: string }[];
    value?: string;
    onpick?: (value: string) => void;
  } = $props();

  const shown = $derived(choices.find((choice) => choice.value === value)?.label);
  // Bits UI moves the focus by script as a finger opens and closes the list, which browsers count as a key's focus;
  // a press by a finger or a mouse keeps the ring off until a key is used.
  let byPointer = $state(false);
</script>

<div class="pick" data-state={value === "" ? "none" : "picked"}>
  <Select.Root type="single" bind:value items={choices} onValueChange={(next) => onpick?.(next)}>
    <Select.Trigger
      class="rk-pick"
      aria-label={shown ? `${label}, ${shown}` : label}
      data-pointer={byPointer ? "" : undefined}
      onpointerdown={() => (byPointer = true)}
      onkeydown={() => (byPointer = false)}
    >
      <span class="words" class:quiet={shown === undefined}>{shown ?? label}</span><Icon name="down" size="small" />
    </Select.Trigger>
    <Select.Portal>
      <Select.Content class="rk-pick-list" sideOffset={6}>
        <Select.Viewport>
          {#each choices as choice (choice.value)}
            <Select.Item class="rk-pick-item" value={choice.value} label={choice.label}>
              {#snippet children({ selected })}{choice.label}{#if selected}<Icon name="check" size="small" />{/if}{/snippet}
            </Select.Item>
          {/each}
        </Select.Viewport>
      </Select.Content>
    </Select.Portal>
  </Select.Root>
</div>

<style>
  .pick { min-width: 0; }
  :global(.rk-pick) { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); width: 100%; min-height: var(--field-height); padding: 0 var(--space-3) 0 var(--space-4); border: 0; border-radius: var(--radius-field); background: var(--field-bg); color: var(--field-ink); font: var(--weight-text) var(--text-lg) / 1 var(--font-text); cursor: pointer; }
  :global(.rk-pick[data-pointer]:focus-visible) { outline: none; box-shadow: none; }
  .words { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .quiet { color: var(--field-quiet); }
  :global(.rk-pick-list) { z-index: var(--layer-keys); max-height: var(--list-height); min-width: var(--bits-select-anchor-width); overflow: auto; padding: var(--space-1); border-radius: var(--radius-field); background: var(--felt-raised); box-shadow: var(--card-shadow); }
  :global(.rk-pick-item) { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-height: var(--target-small); padding: 0 var(--space-3); border-radius: var(--radius-chip); color: var(--chalk); font: var(--weight-strong) var(--text-md) / 1 var(--font-text); cursor: pointer; }
  /* The lit choice is drawn by its fill, for keys, the pad and a finger alike, so no ring on top of it. */
  :global(.rk-pick-item:focus-visible) { outline: none; box-shadow: none; }
  :global(.rk-pick-item[data-highlighted]) { background: var(--felt-deep); color: var(--pay-light); }
  @media (max-width: 37.5rem) and (orientation: portrait) { :global(.rk-pick) { min-height: var(--field-height-phone); font-size: var(--text-md); } }
</style>
