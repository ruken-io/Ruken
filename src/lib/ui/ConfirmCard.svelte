<!-- A question on a card (components.md section 3): blue does the thing, the felt button keeps things as they are; a
     thing that can't be undone uses the red button. Leave without saving, Block, Take it off, Stop payday. -->
<script lang="ts">
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";

  let {
    open = $bindable(false),
    question,
    line,
    yes,
    keep,
    danger = false,
    state = "rest",
    onyes,
    onclose,
  }: {
    open?: boolean;
    question: string;
    line?: string;
    yes: string;
    keep: string;
    danger?: boolean;
    state?: "rest" | "busy" | "failed";
    onyes?: () => void;
    onclose?: () => void;
  } = $props();
</script>

<Card bind:open title={question} look="confirm" {onclose}>
  {#if line}<p>{line}</p>{/if}
  {#snippet actions()}
    <Button wide variant={danger ? "danger" : "main"} {state} onclick={onyes}>{yes}</Button>
    <Button wide variant="quiet" data-pad-first="" onclick={() => (open = false)}>{keep}</Button>
  {/snippet}
</Card>
