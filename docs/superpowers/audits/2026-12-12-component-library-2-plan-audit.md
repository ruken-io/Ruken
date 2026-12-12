- Task: plan audit of the component library spec (PR 75), cycle 2: recheck of the fixes only.
- Last commit examined: 500a86d (fix diff 8d26ab3..500a86d), audit written 2026-12-12 07:32 UTC.
- Next step: the spec session repairs step 6; this auditor rechecks that one fix.
- Open decisions: none.

# Component library: plan audit, cycle 2 (recheck)

**500a86d FAIL: 1 important**

Examined only the fix diff `8d26ab3..500a86d` of `docs/superpowers/specs/2026-12-12-component-library-design.md`, against cycle 1's findings (`2026-12-12-component-library-1-plan-audit.md`). Auditor: Opus 5.5, medium, the same session as cycle 1.

## Cycle 1 findings

| # | Finding | Fix at 500a86d | Result |
|---|---|---|---|
| 1 | Shared names in the page files missing from scope | "Names the page files use" table: four aliases, six blocks added with their units (MessagePage, ChatThread, MessageBox, NoConnectionCard, CookiesNotice in B3; PriceList in B2); Outcome and criterion 2 read the "Shared:" lines; `components.md` gains the names in B1 | Closed |
| 2 | Block words typed into code | Boundaries "Words", `src/lib/words/en.ts` in Where it lives, criterion 9's literal check over text nodes and `aria-label`, `title`, `alt`, `placeholder`, with its own two-case test | Closed |
| 3 | Menu button rule missing | criterion 5 (Menu jumps the ring to the lit MenuBar item, owner 00:28) and criterion 6's intended differences (V1's held View menu stays over a game) | Closed |
| 4 | QRBox encoder dependency | "Not built here": QRBox over a stand-in pattern; slice 5's ShareCard brings the encoder, a library there is a card first (the same pattern as CardForm and Coinflow) | Closed |
| 5 | B1 and B2 skip look and copy | B1 Output "criteria 1, 3 to 10 and 11", B2 "8 and 9 included", both Check cells "plus the visual check" | Closed |
| N1 | Name extraction rule | written in criterion 2 | Closed (see nit 1 below) |
| N2 | Card machine | in the Outcome list and criterion 7 | Closed |
| N3 | Prose machines | criterion 7: the prose arrows are the list | Closed |
| N4 | Lint scope and radius | criterion 1: under `src/`, `border-radius` or `corner-shape` not a token | Closed |
| N5 | V1 pin and test paths | criterion 6 names `fc1b05c` and the paths (the builder reports them confirmed; this auditor still cannot open RukenAppV1, so B1 starts by reading them) | Closed |
| N6 | Empty-pass branch | unit A passes "nothing to run" only with neither `package.json` nor `src/`, fails when `src/` lacks `package.json`; criterion 11 says the same | Closed |
| N7 | AddressField `@` | fixed in B1's pull request, stated under the names table | Closed |
| N8 | Owner's 07:27 yes in `owner-rules.md` | goes in unit A's pull request (the builder writes it for the coordinator, as the project instructions allow) | Closed |

## New finding

### 1. Step 6 swallowed a second copy of the names table and a second "Acceptance criteria" heading

- UNIT: spec, Plan, "Steps inside B1", step 6.
- TAG: Important.
- REQUIREMENT: the brief is the one document every unit is judged against (`staged-path`); it must say each thing once.
- REASON: the edit that added "Names the page files use" also replaced the text `## Lane`, inside step 6's code span, with the whole new section, so the table, its paragraph and a line beginning `## Acceptance criteria` now appear inside step 6. Markdown renders that line as a second "Acceptance criteria" heading, and step 6 no longer reads as a list of the pull request's headings.
- EVIDENCE: `grep -n "^## "` at 500a86d lists `## Acceptance criteria` twice (lines 72 and 136); line 117 reads "6. Draft pull request with `## Lane`, `## Names the page files use"; lines 118 to 135 repeat lines 55 to 70.
- EXPECTED: step 6 reads as it did at 8d26ab3: "Draft pull request with `## Lane`, `## Acceptance criteria`, `## Reaches` (Graphify, `RukenApp/Ruken`), the preview link; then the one review (Fable 5.2, medium), fixes, auto-merge with a merge commit." The table appears once, at line 53.
- FIX: put lines 117 to 136 back to that one line. Files: the spec only. Check: `grep -c "^## Acceptance criteria"` prints 1 and `grep -c "^| ShowMore"` prints 1.

### Nits

- N1. Criterion 2's rule calls "Card on glass" a variant, but that name has no comma, so the rule as written ("a comma and a lower-case word after it") does not catch it; list it with "Card, done" as a named exception.
- N2. B1's Owns cell dropped `svelte.config.js` and added `bunfig.toml`. Storybook's SvelteKit framework and SvelteKit read `svelte.config.js`; say why it is not needed, or put it back.

## Edge cases

Unchanged by the fix diff; cycle 1's table stands (all four planned, PASS as plans). The new NoConnectionCard adds a planned failed-network state for the frame, which strengthens the slow or failed network line.

## CI at 500a86d

Read at 2026-12-12 07:32 UTC: `actionlint` success, `commit-authors` success, `hooks` and `preview link` still running. The verdict is FAIL on finding 1, not on CI.
