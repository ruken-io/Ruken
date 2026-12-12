- Task: plan audit of the component library spec (PR 75), cycle 1.
- Last commit examined: b2c110b (spec head), audit written 2026-12-12 07:28 UTC.
- Next step: the spec session fixes the Important findings; this auditor rechecks only what changed.
- Open decisions: none of the owner's; finding 4 may need one dependency card.

# Component library: plan audit, cycle 1

**b2c110b FAIL: 5 important**

Examined: `docs/superpowers/specs/2026-12-12-component-library-design.md` at b2c110b (first read at 3169dd3; the two later commits change only unit A's check and record the owner's 07:27 UTC yes to serving the catalogue on the preview Worker). Read against `docs/superpowers/map/components.md` and every page file in `docs/superpowers/map/`, `plan.md` section 1 (Component library) and section 2, `owner-rules.md`, `REVIEW.md`, `build`, `staged-path`, `this-repo`, `history.md` (Standing permissions), `.github/workflows/`, `cloudflare/preview/` and `docs/mockups/player/`. Auditor: Opus 5.5, medium.

## Reaches (Graphify, RukenApp/Ruken, index at e4b2fdc)

The repo holds no app code yet. Graphify finds what the plan touches: `ci.yml` (`gate` depends on `hooks`, `actionlint`, `commit-authors`; unit A adds five jobs it must also collect), `preview.yml` (the `preview` job's `wrangler versions upload --config cloudflare/preview/wrangler.jsonc`), `cloudflare/preview/placeholder.js` (`fetch()`), and the rule hooks (`.claude/hooks/rules.json`: `flakyCap.featurePaths` is `src/**`, so B1 onward counts as feature work under the flaky cap; `pictures.paths` is `tests/golden/**`). `docs/mockups/player/tools/gamepad.mjs` builds `gamepad.js`, which GamepadHelpCard draws from. Nothing else calls into the paths the plan owns. The plan names its owned files per unit; it should say that unit A's new jobs go into `gate`'s `needs` and its result checks (it says "in the gate", which is enough for the builder).

## Checked and sound

- Staged path and lanes: the spec is the brief; unit A is lane 3 and is covered by the standing permission of 2026-12-04 22:42 UTC (CI workflow changes after one review and green; `history.md`), plus this audit; the Worker config change has the owner's card yes (07:27 UTC). B1 to B3 are lane 2 (`package.json`, `src/lib/`). The workflow change lands first, alone, as `build` asks.
- Unit A's check (b2c110b): no throwaway branch (the branch limit in Settings is kept); B1's first run is the first run of the code path, with a rule for a failure that is A's.
- Dependencies are the approved stack plus anime.js (owner 2026-12-05 00:05 UTC); no property-test library (needs the owner's yes, `build`).
- Fonts: both woff2 files and licences exist in `docs/mockups/player/fonts/`.
- Gamepad rules in criteria 5 and 6 match the owner's lines of 2026-12-06 00:28 (help card), 00:34 (back triggers, shoulders stay Tabs; cards keep Choose, Close, Move), 14:33 (right stick), 14:57 (D-pad or left stick); no A/B/X/Y (19:48 UTC 12-05); help button only with a pad.
- Toast palette (14:34 UTC 12-06), squircle faces, Dim dims the page not the card, no overflow (17:06 UTC 12-11), verified tick colours (18:38 UTC 12-06): all carried by the map, which the spec follows.
- `data-state` waits, one wait budget, device-made command ids: as `REVIEW.md` standing rules ask.
- Machines listed in the spec match `components.md` section 9 exactly.

## Findings

### 1. Shared components that the page maps use are not in the library's scope

- UNIT: spec, Outcome and criterion 2; plan rows B2 and B3.
- TAG: Important.
- REQUIREMENT: `REVIEW.md` "Screens build only from the component library"; `plan.md` section 1 lists "note (offline, error)" and "consent notice" as library blocks; the spec's own Outcome ("every shared building block ... in components.md").
- REASON: criterion 2 reads only `components.md` sections 2 to 9, but the page files' "Shared:" lines name blocks that `components.md` does not define, and the roadmap's list has two blocks the spec silently drops. Slice 1 onward would then have to build library pieces inside features or break the rule.
- EVIDENCE: `map/game.md:9`, `profile.md:9`, `site.md:7` name **MessagePage**; `game.md`, `profile.md`, `studio.md` name **ShowMore** (components.md has LoadMore); `profile.md:9` names **CodeField** (CodeBoxes?) and **CountryPicker** (PickerList?); `studio.md:9` names **DayPicker** (Calendar?) and **PriceList**; `site.md:7` names **ChatThread and MessageBox** "from the inbox" (inbox.md uses MessageBubble). `map/README.md:117` and `getting-in.md:109` say every page shows the same **NoConnectionCard**, owned by the frame, yet it is listed "only here". `plan.md` line for task 3 lists "consent notice" (CookiesNotice is "only here" in `getting-in.md`) and "note (offline, error)".
- EXPECTED: one reconciled list: each page-file name either maps to a `components.md` name (an alias written down) or is added to a unit's Owns column; NoConnectionCard and the consent notice are either in the library or the spec says, with the roadmap line, that slice 1's `shell` builds them from library pieces.
- FIX: the spec gains a short "Names the page files use" table (alias or added, and which unit), and criterion 2's name test also reads every "Shared:" line in `docs/superpowers/map/*.md`. Files: the spec only (`components.md` aliases may be added in the same PR).

### 2. Block words are not tied to the words file the app needs

- UNIT: spec, criterion 9 and Where it lives.
- TAG: Important.
- REQUIREMENT: owner 2026-12-05 17:24 UTC (the entire app easy to translate); `plan.md` slice 1: "Every word on every screen ... comes from one words file per language, never typed into the code ... a test fails when a screen has a word outside the file".
- REASON: the library holds many words (Try again, Sending, Copied, Leave without saving?, Sign in first, the GamepadKeyboard keys, every icon button's spoken name). The spec only says they are "the mockups' words"; typed into the blocks, every one fails slice 1's test and the library is reworked a slice later.
- EVIDENCE: spec criterion 9; plan section 1, Slice 1, last line.
- EXPECTED: blocks take every word (including spoken names) from one English words module under `src/lib/` that slice 1's per-language words file extends, or as props from the page; never as a literal in a `.svelte` file.
- FIX: add to Where it lives (`src/lib/words/en.ts` or similar) and to criterion 9 a check that fails on a visible or spoken English literal inside `src/lib/ui/*.svelte`. Files: the spec only.

### 3. The gamepad Menu button rule is missing

- UNIT: spec, criteria 5 and 6.
- TAG: Important.
- REQUIREMENT: owner 2026-12-06 00:28 UTC: "The Menu button jumps the glow to the menu bar." No later line replaces it (00:34 adds the back triggers; 00:41 is the feed sign-off; the middle button opening help comes from the 00:28 card).
- REASON: criterion 5 lists every other control and criterion 6 lists the intended differences from V1, but neither has the Menu button; `components.md` section 8 "Moves" drops it too, so the builder will not build it.
- EVIDENCE: `owner-rules.md` line 176; spec criteria 5 and 6; `components.md:143`.
- EXPECTED: with a pad, Menu moves the ring to the lit MenuBar item (where a MenuBar shows), tested in the catalogue; listed as an intended difference if V1 did otherwise.
- FIX: one clause in criterion 5 and, if needed, one in criterion 6's list. Files: the spec (and optionally `components.md` section 8).

### 4. QRBox needs a QR encoder the dependency list does not allow

- UNIT: spec, Boundaries (Dependencies); plan row B3 (section 6, QRBox).
- TAG: Important.
- REQUIREMENT: the spec's own boundary "nothing else is added ... A need for anything else is a card first"; CLAUDE.md (a new dependency the brief does not cover is the owner's).
- REASON: the mockups draw a fixed picture (`.qri`, `.qrimg` in `feed-a-reels.html`, `game.html`), but the real QRBox turns a link into a scannable code. That takes a QR library or a hand-written encoder, and the spec says neither, so B3 hits an unplanned card or an unplanned hand-rolled encoder.
- EVIDENCE: `components.md` section 6, QRBox (Fd, Pf, St, Jn crypto); spec Dependencies list.
- EXPECTED: the spec decides now: a named small QR library asked by card before B3 starts, or a hand-written encoder with its own unit tests (decode round trip in the test kit), or B3 builds QRBox over a stand-in code and the slice that first shows a real one plugs the encoder in (as CardForm does with Coinflow).
- FIX: one line under Boundaries, and the open product question if a card is chosen. Files: the spec only.

### 5. B1 and B2 skip the look and copy checks

- UNIT: plan table, rows B1 and B2 (Output and Check).
- TAG: Important.
- REQUIREMENT: `REVIEW.md` standing rules (a changed picture goes through `visual-check`; drunk-grandma words; each component names its reference); spec criteria 8 and 9.
- REASON: B1 and B2 claim criteria 1, 3 to 7, 10, 11 only; criteria 8 (each block beside its mockup state) and 9 (the mockups' words, spoken names) are put on B3. B1 ships the frame, Card, every Button state and Toast, and B2 every field with its error words, so two merged units carry pictures and words that no check compared with the approved mockups, and their reviewers have no criterion to judge them by.
- EVIDENCE: spec plan table, B1 Output "criteria 1, 3 to 7, 10, 11"; B3 Output "criteria 2 (now complete), 8 and 9".
- EXPECTED: each unit meets criteria 8 and 9 for its own blocks (shots beside the mockup states, words and spoken names checked); the owner still looks once, after B3.
- FIX: add 8 and 9 to the B1 and B2 Output cells, and "plus the visual check" to their Check cells. Files: the spec only.

### Nits

- N1. Criterion 2's name test needs an extraction rule: `components.md` bolds compound names ("CountBadge and Dot", "Calendar and TimePicker", "FieldError, Hint, Note", "TalkRow and Reply"), variants ("Card, done", "Card on glass") and a non-component ("Moves" in section 8). Say how names are split and what is skipped.
- N2. `map/README.md` lists a Card machine among the shared machines ("Loader, Command, Card, Form, ..."); `components.md` section 9 and the spec do not. The Card's open, stack-by-Back and Leave without saving? behaviour is covered as an edge case; say whether it is a machine.
- N3. Criterion 7 tests each machine "from its diagram", but Form, Code, Upload, Second yes and Player are prose only. Say the prose arrows are the list.
- N4. Criterion 1's lint rule covers every `.ts` file; scope it to `src/` (tests and the rule's own bad-file fixture write sizes), and define "a radius" (a `border-radius` or `corner-shape` value).
- N5. Criterion 6 should name V1's pinned commit `fc1b05c` (`this-repo`: never port from a later main) and whether `pad-focus.ts` has its own V1 test. The auditor could not open `RukenApp/RukenAppV1` (outside this session's repo scope), so the V1 test paths are unverified; B1 confirms them first.
- N6. Unit A's "nothing to run" branch should end when `package.json` lands: B1 removes it (or makes a missing `package.json` fail), so a later deletion cannot pass the code jobs empty (`build`: no flag that lets an empty suite pass).
- N7. `components.md` AddressField says `ruken.io/` then the name; the owner's 2026-12-12 06:59 UTC rule and `sheets.html` draw `ruken.io/@`. The spec's "mockups win over the map" already settles it; the map line is stale.
- N8. The owner's 07:27 UTC yes ("Yes, serve the catalogue") belongs in `owner-rules.md` (the coordinator's file).

## Edge cases

A plan audit judges whether each case has a planned test that a program runs; nothing here was run, as no code exists yet.

| Case | Planned check | Result |
|---|---|---|
| Leaving mid-request | Command story unmounted while `sending`; asserts no report to a gone screen and the id kept; Card with typed words asks Leave without saving? | PASS (planned, criterion and edge-case section) |
| Slow or failed network | slow and failed stories for Loader, Command, Upload, Payment, CardForm; unit test drives the wait budget with an injected clock to `failed`, Try again back to start | PASS (planned) |
| Smallest phone | criterion 4 runs every story at 360x640 with box-measured spill and overlap | PASS (planned) |
| WebKit | `stories-webkit` job on a macOS runner in unit A, squircle fallback and `backdrop-filter` checked there | PASS (planned; no WebKit in a cloud container, so the CI job is the only evidence) |

## CI at b2c110b

Read at 2026-12-12 07:29 UTC, every job ended: `hooks` success, `actionlint` success, `commit-authors` success, `gate` success, `preview link` success. The verdict is FAIL on the findings above, not on CI.
