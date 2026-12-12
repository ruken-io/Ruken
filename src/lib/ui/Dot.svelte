<!-- A small dot for "new" or "live" (components.md section 4). -->
<script lang="ts">
  let { kind = "new" }: { kind?: "new" | "live" } = $props();
</script>

<span class="dot {kind}" aria-hidden="true" data-state={kind}></span>

<style>
  .dot { display: inline-block; width: var(--space-3); height: var(--space-3); border-radius: var(--radius-round); background: var(--pip); flex: none; }
  .live { box-shadow: 0 0 0 var(--space-1) var(--wash); }
</style>
