<!-- A field and the gamepad keyboard sharing its words, as a screen wires them: the keyboard is up while a pad types
     into the field, and Done puts it away. Not part of the library. -->
<script lang="ts">
  import { untrack } from "svelte";
  import GamepadKeyboard from "../lib/ui/GamepadKeyboard.svelte";
  import PhoneField from "../lib/ui/PhoneField.svelte";
  import TextField from "../lib/ui/TextField.svelte";

  let { numbers = false, start = "" }: { numbers?: boolean; start?: string } = $props();
  let value = $state(untrack(() => start));
  let open = $state(true);
</script>

{#if numbers}<PhoneField bind:value />{:else}<TextField label="Name your game" bind:value />{/if}
<GamepadKeyboard bind:open bind:value {numbers} />
