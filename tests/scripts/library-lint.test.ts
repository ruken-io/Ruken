// The two library lint rules, each with one bad and one good file (spec criteria 1 and 9).
import { describe, expect, it } from "bun:test";
import { rawValues, typedWords } from "../../scripts/library-lint.ts";

describe("rawValues (criterion 1)", () => {
  it("finds every raw colour, size, radius and glass value outside the tokens file", () => {
    const bad = `.a { color: #fff; background: rgb(0 0 0 / .5); border: hsl(10 20% 30%); padding: 12px;
      border-radius: 8px; corner-shape: bevel; backdrop-filter: blur(4px); }`;
    expect(rawValues(bad).map((one) => one.what)).toEqual([
      "colour #fff",
      "colour rgb(",
      "colour hsl(",
      "size 12px",
      "radius 8px",
      "size 8px",
      "corner bevel",
      "backdrop-filter",
      "size 4px",
    ]);
  });

  it("lets tokens through", () => {
    const good = `.a { color: var(--chalk); padding: var(--space-3); border-radius: var(--radius-button);
      corner-shape: var(--corner); width: calc(100% - var(--edge)); line-height: 1.2; opacity: 0.5; }`;
    expect(rawValues(good)).toEqual([]);
  });
});

describe("typedWords (criterion 9)", () => {
  it("finds English typed into a block, as text or as a spoken name", () => {
    const bad = `<script lang="ts">let a = "fine in code";</script>
      <button aria-label="Close" title="Shut it">Try again</button><style>.x{}</style>`;
    expect(typedWords(bad)).toEqual(['aria-label="Close"', 'title="Shut it"', "Try again"]);
  });

  it("lets words from the words module through", () => {
    const good = `<script lang="ts">import { words } from "../words/en.ts";</script>
      <button aria-label={words.card.close} title={label}>{words.common.tryAgain}</button>
      {#if busy}<span>{words.button.sending}</span>{/if} <span> · </span> <b>{count}</b>`;
    expect(typedWords(good)).toEqual([]);
  });
});
