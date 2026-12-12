**d8cedcb FAIL: 3 important**

Reviewer: Fable 5.2, medium, the same reviewer as cycle 1. Recheck of the fix diff only, `32061fe..d8cedcb` (996d048, 82e8d26, 4d5fffc, d8cedcb), PR 78, unit B1, lane 2.

Current task: recheck of PR 78 at d8cedcb. Last commit: d8cedcb. Next step: the builder fixes the three findings below and messages this reviewer. Open decisions: none for the owner.

## What ran

- At d8cedcb in a cloud container: `pnpm install --frozen-lockfile` clean, `bun lint` clean, `bun check` 0 errors, `bun test` 193 pass, `pnpm build` built 109 stories.
- My own Playwright probes on that build (Chromium, the four sizes) for each of the twelve findings, and shots beside the feed and profile mockups.

## CI at d8cedcb

| Job | Result |
|---|---|
| hooks, actionlint, commit-authors, lint, typecheck, unit, build, preview link | success |
| stories (chromium 1/6 to 6/6) | success (489 passed, 10 skipped across the six) |
| stories (webkit) | success (489 passed, 10 skipped) |
| gate | success |

The 10 skips are "a click shows no ring" and "a tap presses it" on the five busy Button stories, which have nothing that takes a press.

## The twelve findings from cycle 1

| # | Finding | Result | Evidence |
|---|---|---|---|
| 1 | WebKit job red | fixed | job green at d8cedcb, same assertions, Option-Tab on WebKit |
| 2 | no glass blur outside Safari, untested | fixed | built CSS keeps both lines; `backdrop-filter` computes `blur(...)` on all eight glass stories; `looks.pw.ts` asserts it on both engines |
| 3 | Button and PlayButton not glass over a clip | fixed | both compute a gradient and `blur(24px)` |
| 4 | a press on the card's edge closes it | fixed | clicks 8px inside the left edge and 3px inside the bottom right leave `open`; a click on the dim gives `closed`; test in `looks.pw.ts` |
| 5 | see-through pinned row | fixed on solid cards, **new fault on the glass card** | `.actions` computes `rgb(17, 47, 44)` at all four sizes; see A below |
| 6 | RoomList can't be closed with keys or pad | fixed | two tests in `looks.pw.ts`; Escape and the pad's Back close it, focus returns to Rooms |
| 7 | Toast always at the top | fixed | bottom gap 112px at all four sizes; "Toast, at the top" at 86px |
| 8 | Switch: only the pill pressable | fixed, **with a new fault** | the row is the control, 72px tall, a click on the title toggles; see B below |
| 9 | criterion 5 parts unchecked | fixed | Enter, Space, click with no ring, touch tap with no ring now run per story; the ring is read from `outline-style` |
| 10 | stories missing for named states | fixed | Button pressed, focus ring, remove; IconButton focus ring; Card asking, each with its `data-state` |
| 11 | Command has no wait budget | fixed | `runs.test.ts` "turns a save that never answers into failed", id kept, late answer not believed |
| 12 | MenuBar on a computer matches neither drawing | the solid rail matches; **the glass bar is one step off** | see C below |

## Important

A. **UNIT** `src/lib/ui/Card.svelte` (`.actions` on `look="glass"`). **REQUIREMENT** criterion 8. **REASON** the fix for finding 5 gives the glass card's bottom row its own glass panel, which draws as a darker slab with square corners inside the card. **EVIDENCE** "Card on glass" at 844x390 and 360x640: `.actions` computes its own `--glass-heavy` gradient and `blur(72px)` on top of the card's; in the shots a dark rectangle sits behind Copy link and its square corner pokes out at the card's rounded bottom corner. Not there at 32061fe. **EXPECTED** one glass surface: the row reads as part of the card, with words not showing through the button row when a long glass card scrolls. **FIX** `Card.svelte` only.

B. **UNIT** `src/lib/ui/Switch.svelte`. **REQUIREMENT** criterion 3 ("each story's root carries `data-state` with that state's name"); REVIEW.md "every save exposes its state as `data-state`, and tests wait on it". **REASON** the fix for finding 8 made Bits UI's own element the root, so `data-state` is now Bits UI's `checked` or `unchecked`, and saving and didn't save are only in a new `data-look`. **EVIDENCE** "Switch, saving" root: `data-state="checked"`, `data-look="saving"`; "Switch, didn't save": `data-state="unchecked"`, `data-look="failed"`. At 32061fe they were `saving` and `failed`. **EXPECTED** `on`, `off`, `saving`, `failed` as `data-state` on the block's root, the whole row still the one control. **FIX** `Switch.svelte` only.

C. **UNIT** `src/lib/ui/MenuBar.svelte`. **REQUIREMENT** criterion 8; finding 12. **REASON** the glass bar on a computer spells out "Ruken"; the approved feed draws the single letter. **EVIDENCE** `<Wordmark short={!overClip} ...>`: "MenuBar, over a clip" at 1440x900 shows "Ruken"; `feed-a-reels.html` at 1440x900 shows "R" at the left of the bar. **EXPECTED** "R" in both computer shapes. **FIX** `MenuBar.svelte` only.

## Nits

- The five busy Button stories skip two tests at run time; a tag that says so (as `display` does) would state it in the story instead.
- `RoomList`: picking a room on a phone closes the list without returning focus to Rooms; "RoomList, open" draws a ring on load with no key pressed.
- Still open from cycle 1, as the builder says: ConfirmCard busy lets Keep and Close work; five tabs on a small phone; `pad-focus.ts` finds Back by its English name; `@internationalized/date` is not named in the body; the body's story count (now 109).

## Edge cases

- **Leaving mid-request**: `runs.test.ts` (193 pass at d8cedcb), `pad.pw.ts` on both engines in CI. PASS.
- **Slow or failed network**: Loader and Command budgets with an injected clock, `runs.test.ts`. PASS.
- **Smallest phone**: catalogue test at 360x640 green on both engines; my probe at 360x640 found no control under 44px and finding A. FAIL (A).
- **WebKit**: CI job `stories (webkit)` at d8cedcb, 489 passed; glass blur and the corner checked there by `looks.pw.ts`. PASS.
