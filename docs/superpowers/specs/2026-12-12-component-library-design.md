# Component library: design and plan

Roadmap task 3 in `docs/superpowers/plan.md` ("Component library (task 3, before any feature is built)"), step 2 of the owner's three (2026-12-11 18:05 UTC: map, then build the components, then build the app). The map is done (PR 72, `docs/superpowers/map/`). The owner signed off the last mockups on 2026-12-12 06:41 UTC: "Gold, ... let's get to work".

Staged path (`staged-path`): the work is wide and one of its units is lane 3, so this one document is the brief: outcome, criteria, boundaries, plan. It merges on green once its plan audit passes.

## Outcome

One library that every screen of the app is built from, browsable in Storybook, with:

- one tokens file made from the approved mockups;
- every shared building block and shared card in `docs/superpowers/map/components.md`, each in every state the map names, at every layout;
- every block the page files' "Shared:" lines name, by the table in "Names the page files use" below, and the roadmap's consent notice and offline note;
- the shared state machines (Loader, Command, Card, Form, Code, Upload, Check, Payment, Second yes, Player) as plain TypeScript, each writing its state as `data-state`;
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
- **Not built here**: GamepadHelpCard's per-page job lists (each page brings its own), CardForm's live Coinflow frame (the block is built with its loading, didn't load, blank, filled and wrong states over a stand-in frame; slice 3 plugs Coinflow in), QRBox's encoder (QRBox is built with its frame, the face in the middle and its sizes over a stand-in pattern; the first slice that shows a real code, slice 5's ShareCard, brings the encoder, and a QR library there is a card to the owner first), real clip files (stories use small sample MP4s made in the test kit, never real makers' clips).
- **Words**: no block writes an English word. Every visible word and every spoken name comes from one English words module, `src/lib/words/en.ts`, which slice 1's per-language words files extend (owner 2026-12-05 17:24 UTC: the app easy to translate; plan slice 1: a test fails on a word outside the words file), or arrives as a prop from the page.

## Where it lives

```
src/lib/ui/tokens.css        the one tokens file (colour, maker colours, type, shape, glass, layout, motion)
src/lib/ui/fonts/            the two fonts and their licences
src/lib/ui/<Block>.svelte    one file per block, by the names in components.md
src/lib/ui/index.ts          the library's public surface
src/lib/words/en.ts          every word and spoken name the blocks use, keyed by block
src/lib/machines/<name>.ts   the shared state machines, no Svelte imports
src/lib/pad/                 gamepad.ts, pad-moves.ts, pad-focus.ts (ported), keyboard.ts (GamepadKeyboard's logic)
src/stories/<Block>.stories.svelte   one story per drawn state
tests/lib/machines/, tests/lib/pad/  bun unit tests, mirroring src/
tests/stories/               Playwright over the built catalogue
tests/architecture.test.ts   the layer rule (build): lib imports no feature; machines import no Svelte
```

`src/lib/` is shared code with no feature logic, as `build` asks; the map's `shell` feature (slice 1) composes these blocks into the app frame.

## Names the page files use

The page files' "Shared:" lines name a few blocks that `components.md` names otherwise or not at all. Each is an alias of a library name or is added here, with the unit that builds it.

| Page files say | Library builds | Unit |
|---|---|---|
| ShowMore | LoadMore (alias) | B3 |
| CodeField | CodeBoxes (alias) | B2 |
| CountryPicker | PickerList, country list (alias) | B2 |
| DayPicker | Calendar (alias) | B2 |
| PriceList | **PriceList**, added: a price picked from a list, "You get about" under it, and the prices around the world (studio `#x-price`, `.ctryp`) | B2 |
| MessagePage | **MessagePage**, added: a whole page in place of a page that cannot show (game `#gone`, `#missing`; profile `.pgone`): a title, one line, one button | B3 |
| ChatThread | **ChatThread**, added: a help thread's MessageBubble list, newest at the foot | B3 |
| MessageBox | **MessageBox**, added: the box under a ChatThread with Send (TextArea with the Command machine) | B3 |
| NoConnectionCard | **NoConnectionCard**, added: the solid card with Try again that every page shows when the connection is off (`getting-in.md`, `map/README.md`); the roadmap's "note (offline, error)" is it plus Note | B3 |
| CookiesNotice | **CookiesNotice**, added: the roadmap's consent notice, two switches, Save and "What always stays" (`getting-in.md`) | B3 |

`components.md` gains these names in B1's pull request so the map and the library stay one list. AddressField follows the owner's 2026-12-12 06:59 UTC rule and `sheets.html`: `ruken.io/@` then the name (the map line is stale and is fixed in the same pull request).

## Acceptance criteria

Each is observed by a program unless it says "the owner".

1. **Tokens.** `src/lib/ui/tokens.css` holds every colour, size, radius, glass value, layout width and motion named in `components.md` section 1, with the values in `shared.css` and each page's fix blocks. A lint rule fails any `.svelte`, `.css` or `.ts` file under `src/` other than `tokens.css` that writes a hex colour, `rgb(`, `hsl(`, a `px` size, a `border-radius` or `corner-shape` value that is not a token, or a `backdrop-filter`. Tests and the rule's own fixtures are outside `src/`. Its own test feeds it one bad file and one good file.
2. **Every block.** Every block, card and machine in `components.md` sections 2 to 9, and every name in the page files' "Shared:" lines (through the table below), exists by that name and is exported from `src/lib/ui/index.ts` or `src/lib/machines/`. A test reads the names and fails on any that is missing from the catalogue. How it reads them: each bold name in `components.md` sections 2 to 8 and each `### <Name>` in section 9, split on ", " and " and "; a bold name with a comma and a lower-case word after it is a variant of the name before the comma ("Card, done", "Card on glass" is a variant of Card); "Moves" in section 8 is a rule, not a block, and is skipped; in a "Shared:" line, words in brackets are dropped, and the names are split the same way; a name in the alias column maps to its library name. Until B3, the test checks only the sections its unit owns.
3. **Every state.** Each block has one story per state the map names for it (rest, pressed, focus, disabled, busy, failed where they apply, and each named state such as ShareCard's "picked several" or Payment's `declined`). Each story's root carries `data-state` with that state's name. The catalogue test opens every story and waits on `data-state`, never on a clock.
4. **Every layout.** The catalogue test opens every story at 360x640, 820x1180, 844x390 and 1440x900 (the plan's four layouts plus the smallest phone) and fails when anything spills past the screen edge or two controls overlap, measured from element boxes.
5. **Touch, keys and gamepad.** For every story with a control: Tab reaches it and a focus ring shows only for keyboard focus; Enter or Space presses it; with a stand-in gamepad (V1's `tests/browser/support/pad.ts` method), the D-pad and left stick move the ring, the bottom button presses, the right button closes a Card, the shoulders step Tabs, the back triggers step the MenuBar, the Menu button jumps the ring to the lit MenuBar item where a MenuBar shows (owner 2026-12-06 00:28 UTC), the right stick scrolls, the middle button opens GamepadHelpCard, and GamepadHelpButton shows only while a pad is in use. Touch taps press it under the phone profiles.
6. **Gamepad port.** From V1 at its pinned commit `fc1b05c` only (`this-repo`), `src/lib/gamepad.ts`, `pad-moves.ts` and `pad-focus.ts` move over with their tests `tests/lib/gamepad.test.ts` and `tests/lib/pad-moves.test.ts` (paths confirmed at `fc1b05c`; `pad-focus.ts` has no unit test there and is covered in V1 by `tests/browser/gamepad.test.ts` and `cookie-card-pad.test.ts`, whose cases move into the catalogue test). They pass unchanged except for the intended differences, which are listed: back triggers step the MenuBar (owner 2026-12-06 00:34), right stick scrolls (14:33), the middle button opens the help card (00:28, 00:41), the Menu (View) button jumps the ring to the MenuBar (00:28; V1 used a View press held a second as the menu over a game, which stays over a game), D-pad or left stick moves between things (14:57).
7. **Machines.** Each machine's transitions are unit-tested from `components.md` section 9: every arrow in a diagram, and every arrow the prose names for Form, Code, Upload, Second yes and Player, is allowed, and any other throws. The Card machine (closed, open, stacked by Back, asking Leave without saving?, closing) is drawn from section 3's rules. Command takes a device-made id and moves to `done` only on the server's yes; Loader turns `loading` into `failed` after the one wait budget (spec section 9, "no spinner without an end").
8. **Look.** Each block matches its approved mockup: the visual check (`visual-check`) shoots each story at the device matrix and sets it beside the mockup state it came from on one screens page; the owner looks once at the end. The squircle has the Safari and Firefox fallback.
9. **Copy.** Words inside blocks (Try again, Sending, Copied, Leave without saving?, Sign in first and the rest) are the mockups' words, kept in `src/lib/words/en.ts`. Every icon button has a spoken name from the same module. A lint check fails on any visible or spoken English word written as a literal in `src/lib/ui/*.svelte` (text nodes and `aria-label`, `title`, `alt` and `placeholder` values); its own test feeds it one bad and one good block.
10. **Reduced motion.** With reduced motion on, nothing moves except the progress bar filling and the spinner.
11. **Checks.** `pnpm install --frozen-lockfile`, `bun lint`, `bun check`, `bun test` and `pnpm build` (the Storybook build until slice 1) pass, in CI, inside the gate. Once `src/` exists, a missing `package.json` fails the code jobs instead of passing them empty (unit A builds this in).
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
| A | CI and preview for code | 3 (CI workflow files; standing permission 2026-12-04 22:42 UTC covers CI changes after one review and green) | this spec merged | `.github/workflows/ci.yml`, `.github/workflows/preview.yml`, `cloudflare/preview/` | `lint`, `typecheck`, `unit`, `build`, `stories` (Chromium, Linux, in the 6 pieces of Settings) and `stories-webkit` (macOS) jobs, each added to `gate`'s `needs` and to its result checks (and to its re-read list for an edited body); each prints "no package.json yet, nothing to run" and passes only while there is neither a `package.json` nor a `src/` folder, and fails when `src/` exists without a `package.json`, so a later deletion cannot pass empty; the preview uploads the built catalogue as the Worker's static files when `package.json` exists, else the placeholder | actionlint; `wrangler deploy --dry-run` of the preview config (no bindings); the gate on its own PR with every code job printing that there is nothing to run; B1's first CI run is the first run of the code path, and a failure there that is A's is fixed in A's files in B1's PR only if it changes no workflow, else in a new lane 3 PR first |
| B1 | Foundation and controls | 2 | A merged | `package.json`, lockfile, `vite.config.ts`, `tsconfig.json`, `bunfig.toml`, ESLint config with the token and words rules, `.storybook/`, `src/lib/ui/tokens.css`, fonts, `src/lib/words/en.ts`, `src/lib/pad/`, `src/lib/machines/`, frame (AppShell, TopRow, MenuBar, RoomList, LanguageButton, Wordmark, Toast, Dim), Card and its variants, buttons and small controls (section 4), FocusRing, HintRow, GamepadHelpButton, GamepadHelpCard, tests; `components.md` name additions | criteria 1, 3 to 10 and 11 for these blocks; the catalogue test and the name test in place | `bun lint`, `bun check`, `bun test`, `pnpm build`, the catalogue test on Chromium locally and both engines in CI, plus the visual check |
| B2 | Fields and forms | 2 | B1 merged | section 5 (TextField to FieldError), PriceList, GamepadKeyboard, Form and Code machines wired to them, `typing` shape | the same criteria, 8 and 9 included, for these blocks | the same, plus the visual check |
| B3 | Lists, clips and shared cards | 2 | B2 merged | sections 6 and 7, MessagePage, ChatThread, MessageBox, NoConnectionCard, CookiesNotice, the shared cards in section 3 (SignInAskCard, ShareCard, ReportCard, LanguageCard, BuyCard, AppealCard, VerifiedInfoCard), Upload, Check, Payment, Second yes and Player wired to their blocks | criteria 2 (now complete), 8 and 9 for these blocks; the screens page for the owner | the same, plus the visual check |

B1 to B3 are split for review size only: each is one lane, one input and one output, and each leaves `main` green with a usable catalogue. The owner's yes (criterion 13) comes after B3. Estimated duration: A half a day, B1 a day, B2 half a day, B3 a day; the overrun in Settings is twice that.

### Steps inside B1 (B2 and B3 follow the same shape)

1. The failing tests first: the catalogue test (criteria 3 to 5) and the name test (criterion 2, which stays failing until B3, so it runs in B1 and B2 against the sections those units own and reads all sections from B3), then the ported gamepad tests, then the machine tests.
2. Scaffold, tokens and the words module; the token and words lint rules, each with its own two-case test.
3. The gamepad layer: port the three files, apply the listed differences, port the stand-in pad for Playwright.
4. Machines, then blocks one section at a time, each with its stories; run the catalogue test on Chromium after each section.
5. `verify`-style drive of the catalogue in a real browser at the five sizes with keys and a stand-in pad; screenshots stay in the scratchpad.
6. Draft pull request with `## Lane`, `## Names the page files use

The page files' "Shared:" lines name a few blocks that `components.md` names otherwise or not at all. Each is an alias of a library name or is added here, with the unit that builds it.

| Page files say | Library builds | Unit |
|---|---|---|
| ShowMore | LoadMore (alias) | B3 |
| CodeField | CodeBoxes (alias) | B2 |
| CountryPicker | PickerList, country list (alias) | B2 |
| DayPicker | Calendar (alias) | B2 |
| PriceList | **PriceList**, added: a price picked from a list, "You get about" under it, and the prices around the world (studio `#x-price`, `.ctryp`) | B2 |
| MessagePage | **MessagePage**, added: a whole page in place of a page that cannot show (game `#gone`, `#missing`; profile `.pgone`): a title, one line, one button | B3 |
| ChatThread | **ChatThread**, added: a help thread's MessageBubble list, newest at the foot | B3 |
| MessageBox | **MessageBox**, added: the box under a ChatThread with Send (TextArea with the Command machine) | B3 |
| NoConnectionCard | **NoConnectionCard**, added: the solid card with Try again that every page shows when the connection is off (`getting-in.md`, `map/README.md`); the roadmap's "note (offline, error)" is it plus Note | B3 |
| CookiesNotice | **CookiesNotice**, added: the roadmap's consent notice, two switches, Save and "What always stays" (`getting-in.md`) | B3 |

`components.md` gains these names in B1's pull request so the map and the library stay one list. AddressField follows the owner's 2026-12-12 06:59 UTC rule and `sheets.html`: `ruken.io/@` then the name (the map line is stale and is fixed in the same pull request).

## Acceptance criteria`, `## Reaches` (Graphify, `RukenApp/Ruken`), the preview link; then the one review (Fable 5.2, medium), fixes, auto-merge with a merge commit.

## Open product questions

- Settled, owner (card, 2026-12-12 07:27 UTC): "Yes, serve the catalogue". Unit A changes `cloudflare/preview/wrangler.jsonc` so the preview Worker serves the built catalogue as static files (Workers static assets, no binding, no new spend).

Nothing else waits on the owner before the build: every look and word is in the approved mockups.
