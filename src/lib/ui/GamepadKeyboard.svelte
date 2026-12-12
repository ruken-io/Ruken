<!-- Our own keyboard for typing with a gamepad, never the system one (components.md sections 5 and 8, join.html
     `.padkeys`): it takes the bottom half while a field is typed into with a pad. The D-pad moves the ring over the
     keys, A types, X deletes, Menu or Done finishes, and Back finishes too. What each key does is in
     src/lib/pad/keyboard.ts. The page opens it when a pad focuses a field, and gets the words back. -->
<script lang="ts">
  import Icon from "./Icon.svelte";
  import { LETTERS, NUMBERS, NUMBERS_AND_BACK, pressKey, type Key, type Typed } from "../pad/keyboard.ts";
  import { PAD_DONE, PAD_ERASE } from "../pad/pad-focus.ts";
  import { words } from "../words/en.ts";

  let {
    open = $bindable(false),
    value = $bindable(""),
    numbers = false,
    most,
    ondone,
  }: {
    open?: boolean;
    value?: string;
    /** Numbers only (a phone number, a code, a card): no letters at all. */
    numbers?: boolean;
    most?: number;
    ondone?: (value: string) => void;
  } = $props();

  let layout = $state<"letters" | "numbers">("letters");
  let capitals = $state(false);
  let panel: HTMLElement | undefined = $state();
  const rows = $derived(numbers ? NUMBERS : layout === "numbers" ? NUMBERS_AND_BACK : LETTERS);

  const finish = () => {
    if (!open) return;
    open = false;
    ondone?.(value);
  };
  const press = (key: Key) => {
    const now: Typed = pressKey({ value, capitals, layout, done: false }, key, most);
    value = now.value;
    capitals = now.capitals;
    layout = now.layout;
    if (now.done) finish();
  };
  const name = (key: Key) =>
    "type" in key
      ? capitals ? key.type.toUpperCase() : key.type
      : { shift: words.keyboard.letters, numbers: words.keyboard.numbers, letters: words.keyboard.letters, space: words.keyboard.space, delete: words.keyboard.delete, done: words.keyboard.done }[key.job];

  // X deletes and Menu says Done, while the keyboard is up.
  $effect(() => {
    const erase = () => open && press({ job: "delete" });
    addEventListener(PAD_ERASE, erase);
    addEventListener(PAD_DONE, finish);
    return () => {
      removeEventListener(PAD_ERASE, erase);
      removeEventListener(PAD_DONE, finish);
    };
  });

  // Opening puts the ring on a key in the middle of the top row, as the mockup lights it.
  $effect(() => {
    if (open && panel !== undefined) panel.querySelector<HTMLElement>(".r .k:nth-child(3)")?.focus();
  });
</script>

<svelte:window
  onkeydown={(event) => {
    if (open && event.key === "Escape") finish();
  }}
/>

{#if open}
  <div class="keys" bind:this={panel} role="group" aria-label={words.keyboard.label} data-state={numbers || layout === "numbers" ? "numbers" : "letters"} data-pad-scope="">
    <p class="hints" aria-hidden="true">
      <span><svg class="pic" viewBox="0 0 32 32"><circle class="off" cx="16" cy="6.5" r="4.3" /><circle class="lit" cx="16" cy="25.5" r="5.6" /><circle class="off" cx="6.5" cy="16" r="4.3" /><circle class="off" cx="25.5" cy="16" r="4.3" /></svg>{words.keyboard.type}</span>
      <span><svg class="pic" viewBox="0 0 32 32"><circle class="off" cx="16" cy="6.5" r="4.3" /><circle class="off" cx="16" cy="25.5" r="4.3" /><circle class="lit" cx="6.5" cy="16" r="5.6" /><circle class="off" cx="25.5" cy="16" r="4.3" /></svg>{words.keyboard.delete}</span>
      <span><svg class="pic" viewBox="0 0 32 32"><rect class="line" x="4" y="7" width="24" height="18" rx="9" /><path class="line" d="M11 13h10M11 16h10M11 19h10" /></svg>{words.keyboard.done}</span>
      <span><svg class="pic" viewBox="0 0 32 32"><path class="lit" d="M12 2.5h8v9.5h9.5v8H20v9.5h-8V20H2.5v-8H12z" /><path class="arrow" d="M16 5.5l2.6 3.6h-5.2zM16 26.5l2.6-3.6h-5.2zM5.5 16l3.6-2.6v5.2zM26.5 16l-3.6-2.6v5.2z" /></svg>{words.keyboard.move}</span>
    </p>
    {#each rows as row, at (at)}
      <div class="r">
        {#each row as key, i (i)}
          <button
            class="k"
            class:job={"job" in key}
            class:ok={"job" in key && key.job === "done"}
            class:space={"job" in key && key.job === "space"}
            class:on={"job" in key && key.job === "shift" && capitals}
            type="button"
            class:del={"job" in key && key.job === "delete"}
            aria-label={"job" in key && key.job === "shift" ? words.keyboard.shift : "job" in key && key.job === "delete" ? words.keyboard.delete : undefined}
            aria-pressed={"job" in key && key.job === "shift" ? capitals : undefined}
            onclick={() => press(key)}
          >
            {#if "job" in key && key.job === "delete"}<Icon name="del" size="small" />{/if}<span class="word">{name(key)}</span>
          </button>
        {/each}
      </div>
    {/each}
  </div>
{/if}

<style>
  .keys { position: fixed; z-index: var(--layer-keys); left: 0; right: 0; bottom: 0; display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-3) var(--space-4); background: var(--keys-bg); }
  .hints { display: flex; justify-content: center; flex-wrap: wrap; gap: var(--space-1) var(--space-3); margin: 0; color: var(--chalk); font: var(--weight-strong) var(--text-xs) / 1 var(--font-text); }
  .hints span { display: inline-flex; align-items: center; gap: var(--space-2); }
  .pic { width: var(--hint-key); height: var(--hint-key); }
  .lit { fill: var(--chalk); }
  .off { fill: none; stroke: var(--chalk); stroke-opacity: 0.55; stroke-width: 1.6; }
  .line { fill: none; stroke: var(--chalk); stroke-width: 1.7; stroke-linecap: round; }
  .arrow { fill: var(--felt-deep); }
  .r { display: flex; gap: var(--space-2); }
  .k { flex: 1 1 0; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); min-width: 0; min-height: var(--key-height); padding: 0; border: 0; border-radius: var(--radius-chip); background: var(--key); color: var(--chalk); font: var(--weight-strong) var(--text-lg) / 1 var(--font-text); cursor: pointer; }
  .job { flex-grow: 1.6; font-size: var(--text-sm); }
  .space { flex-grow: 5; }
  .ok, .on { background: var(--key-on); }
  /* Ten keys across leave Delete no room for its word on an upright phone: its picture says it, and its name is read. */
  @media (max-width: 37.5rem) and (orientation: portrait) { [data-state="letters"] .del .word { display: none; } }
  @media (orientation: landscape) { .keys { left: 50%; right: auto; width: min(var(--keyboard-width), 100%); transform: translateX(-50%); border-radius: var(--radius-card-phone); border-bottom-left-radius: var(--radius-none); border-bottom-right-radius: var(--radius-none); } }
  @media (max-height: 31.25rem) and (orientation: landscape) { .keys { gap: var(--space-1); padding: var(--space-2); } .r { gap: var(--space-1); } .k { min-height: var(--key-height-sideways); font-size: var(--text-md); } }
</style>
