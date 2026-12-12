**32061fe FAIL: 12 important**

Reviewer: Fable 5.2, medium. Commit examined: `32061fe` (PR 78, unit B1, lane 2). Read from `main` (823271e): `REVIEW.md`, the spec `docs/superpowers/specs/2026-12-12-component-library-design.md`. `docs/superpowers/features.md` does not exist on `main` yet (no journeys exist), so there was no journey list to check.

Current task: review of PR 78 at 32061fe. Last commit: 32061fe. Next step: the builder fixes the Important findings and messages this reviewer for a recheck of the fix diff. Open decisions: none for the owner.

While this review ran the builder pushed `996d048` (three test files: Option-Tab on WebKit). It is the fix finding 1 asks for and is not judged here; it and its CI are read at the recheck. Every other finding is in files `996d048` does not touch.

## What ran

- At 32061fe in a cloud container: `pnpm install --frozen-lockfile` clean, `bun lint` clean, `bun check` 0 errors, `bun test` 192 pass, `pnpm build` built 102 stories.
- My own Playwright probes on that built catalogue (Chromium, 360x640, 820x1180, 844x390, 1440x900, a Pixel 7 touch profile, reduced motion on), and screenshots beside `docs/mockups/player/feed-a-reels.html` and `profile.html`.
- Graphify (`RukenApp/Ruken`, index e4b2fdc): none of the new symbols has a caller on `main`; `## Reaches` is right that the only existing file changed is `components.md`.
- The port diffed file by file against `RukenApp/RukenAppV1` at `fc1b05c`: `pad-moves.ts` unchanged, `gamepad.ts` and `pad-focus.ts` differ only by the listed differences plus the two the body names, both unit tests differ only by those. Criterion 6 holds for the three files.

## CI at 32061fe

| Job | Result |
|---|---|
| hooks, actionlint, commit-authors, lint, typecheck, unit, build, preview link | success |
| stories (chromium 1/6 to 6/6) | success |
| stories (webkit) | **failure**: 75 failed, 135 passed |
| gate | **failure** |

## Important

1. **UNIT** `tests/stories/catalogue.pw.ts`, `tests/stories/support/pad.ts`. **REQUIREMENT** criterion 11; REVIEW.md "Edge cases and CI". **REASON** CI is red at this commit. **EVIDENCE** job `stories (webkit)`: 75 tests fail with `Error: Tab reached nothing` at catalogue.pw.ts:94, every one "keys and the gamepad reach every control"; `gate` fails. Safari on a Mac moves Tab to buttons only with Option held, so plain Tab lands on nothing. **EXPECTED** the WebKit job green with the same assertions. **FIX** press the key Safari uses on WebKit (Alt+Tab) in those two files only; no assertion is dropped and no test skipped.

2. **UNIT** `src/lib/ui/tokens.css` (the `.rk-glass*` rules) and the build. **REQUIREMENT** criterion 8; map section 1 (Glass); spec edge case "WebKit: squircle fallback and `backdrop-filter` are checked there". **REASON** the built catalogue has no glass blur outside Safari, and no test checks it. **EVIDENCE** `storybook-static/assets/iframe-*.css` holds `.rk-glass{background:var(--glass);-webkit-backdrop-filter:var(--glass-filter);...}` with the unprefixed line gone; in Chromium `getComputedStyle(el).backdropFilter` is `none` on IconButton over a clip, Tabs over a clip, MenuBar over a clip and Card on glass. **EXPECTED** both lines survive the build and the blur computes on both engines. **FIX** `tokens.css` and/or `vite.config.ts` so the build keeps `backdrop-filter`; one assertion in the catalogue test that a glass story computes a blur (and that a corner falls back to round where squircle is not supported), on both engines.

3. **UNIT** `src/lib/ui/Button.svelte`, `src/lib/ui/PlayButton.svelte`. **REQUIREMENT** map section 4 (Button "glass blue over a clip"; PlayButton "over a clip or solid"); criterion 3. **REASON** neither button is glass over a clip. **EVIDENCE** Button sets `class:glass={overClip}` but its style has no `.glass` rule: "Button, main over a clip" computes `background: rgb(0, 110, 184)`, no gradient. PlayButton's scoped `.play { background: var(--pay) }` beats `.rk-glass-pay`: "PlayButton, play over a clip" computes `background-image: none`. **EXPECTED** both show `--glass-pay` over a clip. **FIX** those two files.

4. **UNIT** `src/lib/ui/Card.svelte` (the dialog's `onclick`). **REQUIREMENT** drunk-grandma rule; map section 3. **REASON** a press on the card's own edge closes it. **EVIDENCE** "Card, open" at 1440x900: a click 8px inside the card's left edge gives `data-state="closed"`; `event.target === dialog` is true for the card's padding as well as for the dim. On "Card, holds typed words" the same click opens Leave without saving?. **EXPECTED** only a press on the dim outside the card closes it. **FIX** `Card.svelte` (compare the press with the card's box), and one case in `tests/stories/pad.pw.ts` or the catalogue test.

5. **UNIT** `src/lib/ui/Card.svelte` (`.actions`). **REQUIREMENT** criterion 8; map section 3 "the main button stays in view however long the content is". **REASON** the pinned bottom row is see-through, so the words scroll visibly behind the button. **EVIDENCE** "Card, long" at 360x640: `.actions` computes `background-color: rgba(0, 0, 0, 0)` (`background: inherit` inherits from FocusRing's `display: contents` wrapper, not the card), and one paragraph overlaps the row's box; it shows under Save in the shot. **EXPECTED** a solid row in the card's fill. **FIX** `Card.svelte`.

6. **UNIT** `src/lib/ui/RoomList.svelte`. **REQUIREMENT** REVIEW.md "Everything works with the keyboard alone"; criterion 5. **REASON** on phones and tablets the open list cannot be closed with keys or the gamepad, and focus is left on a control that is switched off. **EVIDENCE** "RoomList, closed" (Pixel 7): Tab, Enter opens it, focus stays on the now `inert` Rooms button, Escape leaves `data-state="open"`. "RoomList, open" at 820x1180 with a stand-in pad: the right face button leaves `data-state="open"` (the pad offers Escape and nothing listens). The Dim's comment says keys and the pad close it with Back. **EXPECTED** opening moves focus into the list; Escape and the pad's Back close it and return focus to Rooms. **FIX** `RoomList.svelte`, one case in `tests/stories/pad.pw.ts`.

7. **UNIT** `src/lib/ui/Toast.svelte`, its stories. **REQUIREMENT** spec "this library follows [section 10's] What the library does column": "one Toast: bottom by default, top when a card or a keyboard holds the bottom". **REASON** the Toast is always at the top. **EVIDENCE** `.toast { top: var(--toast-top) }`, no other place; measured top 86px at all four sizes. The mockups' base rule is `.gtoast { bottom: 112px }`. **EXPECTED** bottom by default with a `top` variant, a story for each. **FIX** `Toast.svelte`, `tokens.css`, `Frame.stories.svelte`.

8. **UNIT** `src/lib/ui/Switch.svelte`. **REQUIREMENT** criterion 8; map section 1 "touch target 52 to 56px"; drunk-grandma "big obvious buttons". **REASON** only the small pill can be pressed. **EVIDENCE** measured 56x32 in all four Switch stories at every size; the title and line beside it do nothing. The mockups draw the whole row as the control (`<button class="sw">`, `.sw { min-height: 72px }`) with the 56x32 pill inside it. **EXPECTED** the whole row toggles and is the one target. **FIX** `Switch.svelte`.

9. **UNIT** `tests/stories/catalogue.pw.ts`, `playwright.config.ts`. **REQUIREMENT** criterion 5 ("a focus ring shows only for keyboard focus; Enter or Space presses it; ... Touch taps press it under the phone profiles") and criterion 6 (V1's browser cases move over; one of them is "no ring on a tap or click"). **REASON** three parts of the criterion have no check, and the ring check cannot fail. **EVIDENCE** no test presses Enter or Space, none taps, and the config has no touch profile; no test asserts that a click or tap shows no ring; `expect(ring?.outline).not.toBe("0px")` reads `outline-width`, which is `3px` on a button with no ring (measured on a clicked button where `:focus-visible` was false). By hand all three behave: Enter and Space press, a tap presses, no ring after a click or a tap. **EXPECTED** those checks in the catalogue test, with the ring read from `outline-style`. **FIX** the two files named; the body's criterion 5 line then matches the spec's.

10. **UNIT** `src/stories/Button.stories.svelte`, `Controls.stories.svelte`, `Card.stories.svelte`. **REQUIREMENT** criterion 3 ("one story per state the map names: rest, pressed, focus, ...and each named state"). **REASON** named states have no story, so the owner cannot see them in the catalogue. **EVIDENCE** none of the 102 stories shows: Button pressed, Button with the focus ring, Button danger as "pink words for Remove", IconButton focus, or the Card's `asking` state (Leave without saving?), which exists only inside a pad test. **EXPECTED** one story each, its root carrying that `data-state`. **FIX** the three story files (and `Button.svelte` for the Remove look).

11. **UNIT** `src/lib/machines/command.ts`, `tests/lib/machines/runs.test.ts`. **REQUIREMENT** map section 9 Command "sending → failed: no answer or no"; spec edge case "Slow or failed network: Loader, Command, ... a unit test drives the wait budget with an injected clock to failed"; fresh-start spec section 9 "no spinner without an end". **REASON** a save that never answers stays `sending` for ever. **EVIDENCE** `startCommand` takes no clock and sets no timer; `runs.test.ts` drives the budget only for `startLoad`. **EXPECTED** `startCommand` fails after the one wait budget, keeps its id for Try again, and a late answer to a failed try is not believed, as `startLoad` does. **FIX** those two files.

12. **UNIT** `src/lib/ui/MenuBar.svelte`. **REQUIREMENT** criterion 8; spec "the mockups win over the map". **REASON** on a computer the menu does not match either approved drawing. **EVIDENCE** shots at 1440x900. Feed mockup (over a clip): one glass bar lying flat at the top left (R, Feed, Studio, Inbox, You) with Search apart at the top right; library: an upright glass column with Search between Feed and Studio. Profile mockup (solid): bare pictures down the left edge with no panel; library: a raised panel. The inbox dot is a white round dot in both mockups and a red squared one here. **EXPECTED** the two drawn shapes. **FIX** `MenuBar.svelte`, `Dot.svelte` if needed, tokens.

## Nits

- `CopyButton.svelte`: shows "Copied" when the browser refused the copy or has no clipboard (measured with a rejecting clipboard), and never goes back to "Copy link".
- `Tabs.svelte` at 360x640, five tabs: "Reviews" is 63px of ink in a 58px tab (`scrollWidth` 61 > `clientWidth` 58) and touches the tick before it.
- `en.ts`: `stars.pick(1)` reads "1 stars".
- `pad-focus.ts` finds the page's Back button by `aria-label === "Back"`, the English word; it stops working in another language. Carried over from V1; give it a data attribute when slice 1 adds languages.
- `ConfirmCard`, busy: the keep button, Close and Escape still work while it sends (map: "nothing else on the card can be tapped until it ends").
- `catalogue.pw.ts` checks spilling only sideways and only for controls.
- The body says 103 stories; the build has 102. The body files the Command and Form arrow edits to `components.md` under "(spec)", but the spec names only the added names and AddressField; they are sensible and disclosed, and they change the drawing the machine test is read from.
- `z-index: 3` and `4` in `TopRow` and `MenuBar` sit outside the layer tokens.
- `animejs` is installed and not used; `@internationalized/date` (a Bits UI peer) is not in the spec's dependency list and should be named in the body.
- Each story's reference (Game Pass, Reels, Linktree) is in a code comment, not in the story's description as the spec says.

## Edge cases

- **Leaving mid-request**: `runs.test.ts` "leaving mid-request" (bun test, 192 pass at 32061fe) and `pad.pw.ts` "a card holding typed words asks" (chromium 6/6 green). PASS.
- **Slow or failed network**: Loader's budget with an injected clock passes; Command has none (finding 11). FAIL.
- **Smallest phone**: the catalogue test at 360x640 is green on Chromium; my probes at 360x640 found findings 5 and 8. FAIL.
- **WebKit**: CI job `stories (webkit)` at 32061fe, 75 failed (finding 1); no check of `backdrop-filter` or the squircle fallback there (finding 2). FAIL.

## What held

Tokens and both lint rules with their two-case tests; the layer rule; the name test; the port against V1; machines' arrows against section 9; contrast of every solid text pair measured at 5.2:1 or better; reduced motion leaves only the spinner moving; identity, `Checked:` line and the body's last line; the preview link serves the catalogue.
