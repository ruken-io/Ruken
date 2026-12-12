<!-- A round-square button with one picture: Back, Close, Search, Share, More, Sound, Gear (components.md section 4).
     Its spoken name is required, since the picture alone says nothing to a screen reader. -->
<script lang="ts">
  import Icon from "./Icon.svelte";
  import type { IconName } from "./icons.ts";

  let {
    icon,
    label,
    on = false,
    overClip = false,
    size = "normal",
    onclick,
    ...rest
  }: {
    icon: IconName;
    label: string;
    on?: boolean;
    overClip?: boolean;
    size?: "normal" | "small";
    onclick?: (event: MouseEvent) => void;
    [key: string]: unknown;
  } = $props();
</script>

<button class="round {size}" class:rk-glass={overClip} class:on type="button" aria-label={label} aria-pressed={on || undefined} data-state={on ? "on" : "rest"} {onclick} {...rest}>
  <Icon name={icon} filled={on && (icon === "heart" || icon === "save" || icon === "star")} />
</button>

<style>
  .round { display: grid; place-items: center; flex: none; width: var(--target); height: var(--target); border: 0; border-radius: var(--radius-round); background: var(--felt-raised); color: var(--chalk); cursor: pointer; transition: transform var(--move-press) var(--move-ease); }
  .round:active { transform: scale(var(--press-scale)); }
  .small { width: var(--target-small); height: var(--target-small); }
  .on { color: var(--pay-light); }
</style>
