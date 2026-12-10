---
name: verify
description: Use when a change alters what the product does, before calling it done and before each commit that changes behavior: starts this repo's app or game from a clean checkout and drives it the way a person would.
---

# Verify

Ruken: swipe game clips, tap Play to play the game right there in the browser, and makers get a page with their links and games. Nothing to start yet: the app arrives with slice 1 (Base) in `docs/superpowers/plan.md`, so this skill is reported as missing until then (`release`, Setup check).

## Start it

From a clean checkout in a cloud container, in order. First pick the Node version (or other runtime) that `engines` in `package.json` asks for. Then install, build, and start every stand-in for an outside service (a database, payments, mail, sign-in), never the real one.

Not written yet. Slice 1 writes them here when it adds `package.json` and the `ruken` Worker; a session knows there is a screen once `package.json` exists at the repo root and `pnpm build` passes on `main`.

It is ready when (not known yet, written by slice 1). Last clean start, timed with `date` before and after: not timed yet, on commit (none yet).

## Drive it

Open it in a real browser: the Chromium and Playwright the container already has (`require('playwright')`, then `chromium.launch()`), at the sizes the change affects (see "Shoot what the change touches" in `visual-check`). Tap, click, type and press keys the way a person would, and find things by their label or role. Take a screenshot at deviceScaleFactor 1 for your own check, and save it in the scratchpad, never in the repo. The main screen, what it shows and how to use it:

None yet. The first screen is the signed-out feed (slice 2); until then there are only the mockups (section 3 of `docs/superpowers/plan.md`), which are pictures, not the app.

## The journeys

One line each, from a person's side: where it starts, the steps, and what they see at the end.

None yet. Slice 1 adds the first, and each slice adds the journeys it builds.

## Stop it

Stop every server it started and clear what it wrote, so the next run starts clean.

None yet: nothing is started.

## When it breaks

A step that breaks or flakes is fixed in this skill first. Each known way a start or a step fails, what it looks like, and the fix:

None yet.
