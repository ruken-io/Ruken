// The layer rule (build: imports go down, no cycles). Features arrive in slice 1; until then the rule is the library's:
// shared code under src/lib imports no feature, and the machines and the gamepad layer are plain TypeScript with no
// Svelte, so pages and tests can use them anywhere.
import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** The layers, lowest first: a file may import only from its own layer or one below it. */
const LAYERS = ["src/lib/machines", "src/lib/pad", "src/lib/words", "src/lib/ui"] as const;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(ts|svelte)$/.test(name) ? [path] : [];
  });
}

const imports = (path: string) =>
  [...readFileSync(path, "utf8").matchAll(/(?:import|export)[^"']*?from\s+["']([^"']+)["']/g)].map((m) => m[1] ?? "");

describe("the layer rule", () => {
  it("src/lib imports no feature", () => {
    const wrong = files("src/lib").flatMap((path) =>
      imports(path)
        .filter((from) => from.includes("features/"))
        .map((from) => `${path} -> ${from}`),
    );
    expect(wrong).toEqual([]);
  });

  it.each(["src/lib/machines", "src/lib/pad", "src/lib/words"])("%s has no Svelte in it", (dir) => {
    const wrong = files(dir).flatMap((path) =>
      imports(path)
        .filter((from) => from === "svelte" || from.startsWith("svelte/") || from.endsWith(".svelte"))
        .map((from) => `${path} -> ${from}`),
    );
    expect(wrong).toEqual([]);
  });

  it("each library layer imports only from itself or the layers below it", () => {
    const layerOf = (path: string) => LAYERS.findIndex((layer) => path.startsWith(layer));
    const wrong: string[] = [];
    for (const [index, layer] of LAYERS.entries())
      for (const path of files(layer))
        for (const from of imports(path).filter((one) => one.startsWith("."))) {
          const target = join(path, "..", from);
          const at = layerOf(target);
          if (at > index) wrong.push(`${path} -> ${target}`);
        }
    expect(wrong).toEqual([]);
  });
});
