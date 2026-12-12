# Component library: design and plan

Roadmap task 3 in `docs/superpowers/plan.md` ("Component library (task 3, before any feature is built)"), step 2 of the owner's three (2026-12-11 18:05 UTC: map, then build the components, then build the app). The map is done (PR 72, `docs/superpowers/map/`). The owner signed off the last mockups on 2026-12-12 06:41 UTC: "Gold, ... let's get to work".

Staged path (`staged-path`): the work is wide and one of its units is lane 3, so this one document is the brief: outcome, criteria, boundaries, plan. It merges on green once its plan audit passes.

## Outcome

One library that every screen of the app is built from, browsable in Storybook, with:

- one tokens file made from the approved mockups;
- every shared building block and shared card in `docs/superpowers/map/components.md`, each in every state the map names, at every layout;
- the shared state machines (Loader, Command, Form, Code, Upload, Check, Payment, Second yes, Player) as plain TypeScript, each writing its state as `data-state`;
- the gamepad layer ported from V1 and brought up to the owner's later gamepad rules, on every block;
- a catalogue the owner looks through and says yes to (the roadmap's "Done when").

Nothing here is a screen or a feature. No page, route, server call or database is built: those are slice 1 onward.

## What is the owner's and what is ours

- What each block looks like and says is in the approved mockups (`docs/mockups/player/`) and `docs/superpowers/owner-rules.md`. The mockups win over the map; the map wins over this file.
- The "Drawn two ways" table in `components.md` section 10 is ours to settle; this library follows its "What the library does" column.
- Motion is drawn only as stills. The tokens file names each move (anime.js, owner 2026-12-05 00:05 UTC); the owner judges it in the catalogue.
- Reference each block follows (REVIEW.md): Game Pass for the frame, focus ring and gamepad; Reels for the clip pieces and ActionRail; Linktree for Row, Tile and profile pieces. Each story's description names it.

## Boundaries

- **Dependencies** (all in the approved spec or an owner rule; nothing else is added): Svelte 5, SvelteKit, Vite, TypeScript, Bits UI, Storybook (its SvelteKit framework and the Svelte CSF addon), anime.js (owner 2026-12-05 00:05 UTC), ESLint with the Svelte plugin, svelte-check, Playwright, bun for unit tests. No property-test library, no axe, no other UI kit. A need for anything else is a card first.
- **Fonts**: Young Serif and Schibsted Grotesk, self-hosted from `docs/mockups/player/fonts/` with their licence files. "Ruken Digits" (plain digits inside titles, owner 2026-12-05 00:44 UTC) is built as in `shared.css`.
- **Spend**: none. The catalogue is served by the existing `ruken-preview` Worker.
- **Not built here**: GamepadHelpCard's per-page job lists (each page brings its own), CardForm's live Coinflow frame (the block is built with its loading, didn't load, blank, filled and wrong states over a stand-in frame; slice 3 plugs Coinflow in), real clip files (stories use small sample MP4s made in the test kit, never real makers' clips).

## Where it lives

```
src/lib/ui/tokens.css        the one tokens file (colour, maker colours, type, shape, glass, layout, motion)
src/lib/ui/fonts/            the two fonts and their licences
src/lib/ui/<Block>.svelte    one file per block, by the names in components.md
src/lib/ui/index.ts          the library's public surface
src/lib/machines/<name>.ts   the shared state machines, no Svelte imports
src/lib/pad/                 gamepad.ts, pad-moves.ts, pad-focus.ts (ported), keyboard.ts (GamepadKeyboard's logic)
src/stories/<Block>.stories.svelte   one story per drawn state
tests/lib/machines/, tests/lib/pad/  bun unit tests, mirroring src/
tests/stories/               Playwright over the built catalogue
tests/architecture.test.ts   the layer rule (build): lib imports no feature; machines import no Svelte
```

`src/lib/` is shared code with no feature logic, as `build` asks; the map's `shell` feature (slice 1) composes these blocks into the app frame.

## Acceptance criteria

Each is observed by a program unless it says "the owner".

1. **Tokens.** `src/lib/ui/tokens.css` holds every colour, size, radius, glass value, layout width and motion named in `components.md` section 1, with the values in `shared.css` and each page's fix blocks. A lint rule fails any `.svelte`, `.css` or `.ts` file outside `tokens.css` that writes a hex, `rgb(`, `hsl(`, a `px` size, a radius or a `backdrop-filter`. Its own test feeds it one bad file and one good file.
2. **Every block.** Every block, card and machine in `components.md` sections 2 to 9 exists by that name and is exported from `src/lib/ui/index.ts` or `src/lib/machines/`. A test reads the names out of `components.md` and fails on any that is missing from the catalogue.
3. **Every state.** Each block has one story per state the map names for it (rest, pressed, focus, disabled, busy, failed where they apply, and each named state such as ShareCard's "picked several" or Payment's `declined`). Each story's root carries `data-state` with that state's name. The catalogue test opens every story and waits on `data-state`, never on a clock.
4. **Every layout.** The catalogue test opens every story at 360x640, 820x1180, 844x390 and 1440x900 (the plan's four layouts plus the smallest phone) and fails when anything spills past the screen edge or two controls overlap, measured from element boxes.
5. **Touch, keys and gamepad.** For every story with a control: Tab reaches it and a focus ring shows only for keyboard focus; Enter or Space presses it; with a stand-in gamepad (V1's `tests/browser/support/pad.ts` method), the D-pad and left stick move the ring, the bottom button presses, the right button closes a Card, the shoulders step Tabs, the back triggers step the MenuBar, the right stick scrolls, the middle button opens GamepadHelpCard, and GamepadHelpButton shows only while a pad is in use. Touch taps press it under the phone profiles.
6. **Gamepad port.** V1's `tests/lib/gamepad.test.ts` and `tests/lib/pad-moves.test.ts` move over and pass unchanged except for the intended differences, which are listed: back triggers step the MenuBar (owner 2026-12-06 00:34), right stick scrolls (14:33), the middle button opens the help card (00:28, 00:41), D-pad or left stick moves between things (14:57). The old Home-or-View-held menu over a game stays.
7. **Machines.** Each machine's transitions are unit-tested from its diagram in `components.md` section 9: every arrow drawn is allowed, and an arrow not drawn throws. Command takes a device-made id and moves to `done` only on the server's yes; Loader turns `loading` into `failed` after the one wait budget (spec section 9, "no spinner without an end").
8. **Look.** Each block matches its approved mockup: the visual check (`visual-check`) shoots each story at the device matrix and sets it beside the mockup state it came from on one screens page; the owner looks once at the end. The squircle has the Safari and Firefox fallback.
9. **Copy.** Words inside blocks (Try again, Sending, Copied, Leave without saving?, Sign in first and the rest) are the mockups' words. Every icon button has a spoken name.
10. **Reduced motion.** With reduced motion on, nothing moves except the progress bar filling and the spinner.
11. **Checks.** `pnpm install --frozen-lockfile`, `bun lint`, `bun check`, `bun test` and `pnpm build` (the Storybook build until slice 1) pass, in CI, inside the gate.
12. **Preview.** Every library pull request's preview link opens its Storybook.
13. **The owner** looks through the catalogue and says yes (roadmap "Done when").

## Edge cases

- **Leaving mid-request.** Command: a story unmounts a block while `sending`; the test asserts the machine does not report `failed` or `done` to a gone screen and that the command's id is kept for the server's answer. Card: closing with typed words asks Leave without saving?
- **Slow or failed network.** Loader, Command, Upload, Payment and CardForm stories each have a slow and a failed state; a unit test drives the wait budget with an injected clock to `failed`, and Try again goes back to the start state.
- **Smallest phone.** Criterion 4 runs every story at 360x640.
- **WebKit.** The catalogue test runs on WebKit on a macOS runner in CI (spec section 8). Squircle fallback and `backdrop-filter` are checked there.

## Plan

Four units, in order. Each is one pull request on this thread's branch name, opened as a draft with a preview link.

| # | Unit | Lane | Waits on | Owns | Output | Check |
|---|---|---|---|---|---|---|
| A | CI and preview for code | 3 (CI workflow files; standing permission 2026-12-04 22:42 UTC covers CI changes after one review and green) | this spec merged | `.github/workflows/ci.yml`, `.github/workflows/preview.yml`, `cloudflare/preview/` | `lint`, `typecheck`, `unit`, `stories` (Chromium, Linux, in the 6 pieces of Settings) and `stories-webkit` (macOS) jobs in the gate, each printing "no package.json yet, nothing to run" and passing while there is no `package.json`; the preview uploads the built catalogue as the Worker's static files when `package.json` exists, else the placeholder | actionlint; `wrangler deploy --dry-run` of the preview config (no bindings); the gate on its own PR with every code job printing that there is nothing to run; B1's first CI run is the first run of the code path, and a failure there that is A's is fixed in A's files in B1's PR only if it changes no workflow, else in a new lane 3 PR first |
| B1 | Foundation and controls | 2 | A merged | `package.json`, lockfile, `svelte.config.js`, `vite.config.ts`, `tsconfig.json`, ESLint config with the token rule, `.storybook/`, `src/lib/ui/tokens.css`, fonts, `src/lib/pad/`, `src/lib/machines/`, frame (AppShell, TopRow, MenuBar, RoomList, LanguageButton, Wordmark, Toast, Dim), Card and its variants, buttons and small controls (section 4), FocusRing, HintRow, GamepadHelpButton, GamepadHelpCard, tests | criteria 1, 3 to 7, 10, 11 for these blocks; the catalogue test and the name test in place | `bun lint`, `bun check`, `bun test`, `pnpm build`, the catalogue test on Chromium locally and both engines in CI |
| B2 | Fields and forms | 2 | B1 merged | section 5 (TextField to FieldError), GamepadKeyboard, Form and Code machines wired to them, `typing` shape | the same criteria for these blocks | the same |
| B3 | Lists, clips and shared cards | 2 | B2 merged | sections 6 and 7, the shared cards in section 3 (SignInAskCard, ShareCard, ReportCard, LanguageCard, BuyCard, AppealCard, VerifiedInfoCard), Upload, Check, Payment, Second yes and Player wired to their blocks | criteria 2 (now complete), 8 and 9; the screens page for the owner | the same, plus the visual check |

B1 to B3 are split for review size only: each is one lane, one input and one output, and each leaves `main` green with a usable catalogue. The owner's yes (criterion 13) comes after B3. Estimated duration: A half a day, B1 a day, B2 half a day, B3 a day; the overrun in Settings is twice that.

### Steps inside B1 (B2 and B3 follow the same shape)

1. The failing tests first: the catalogue test (criteria 3 to 5) and the name test (criterion 2, which stays failing until B3, so it runs in B1 and B2 against the sections those units own and reads all sections from B3), then the ported gamepad tests, then the machine tests.
2. Scaffold and tokens; the token lint rule with its own two-case test.
3. The gamepad layer: port the three files, apply the listed differences, port the stand-in pad for Playwright.
4. Machines, then blocks one section at a time, each with its stories; run the catalogue test on Chromium after each section.
5. `verify`-style drive of the catalogue in a real browser at the five sizes with keys and a stand-in pad; screenshots stay in the scratchpad.
6. Draft pull request with `## Lane`, `## Acceptance criteria`, `## Reaches` (Graphify, `RukenApp/Ruken`), the preview link; then the one review (Fable 5.2, medium), fixes, auto-merge with a merge commit.

## Open product questions

- Unit A changes `cloudflare/preview/wrangler.jsonc` so the preview Worker serves the built catalogue as static files (Workers static assets, no binding, no new spend). The standing permission names CI workflow changes; the Worker's config is asked of the owner once by card before unit A merges.

Nothing else waits on the owner before the build: every look and word is in the approved mockups.
