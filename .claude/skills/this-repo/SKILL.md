---
name: this-repo
description: Use before any work in RukenApp/Ruken: its layout, CI, previews, deploys and the allow lists for sized runs.
---

# This repo: Ruken

- **What it is:** the Ruken app, rebuilt from the approved spec `docs/superpowers/specs/2026-12-04-ruken-fresh-start-design.md`. Work follows the one plan, `docs/superpowers/plan.md` (its roadmap and queue), in order.
- **Old code to port from:** `RukenApp/RukenAppV1` (was `mcthaydt/RukenApp`; renamed, private and archived on 2026-12-04), pinned at `fc1b05c37a8d881c2c0ed75fd501446e98122d1b`; never port from a later main. The feed worker lives in `RukenApp/RukenPrivate` (private), which this repo must keep compatible with (spec section 5).
- **Public repo.** Tests run only in cloud containers and in CI; nothing runs on the owner's computer. Screenshots go to GitHub's artifact storage.
- **Layout (from slice 1):** one folder per feature slice under `src/features/<slice>/` (domain, ports, adapters, routes, components, tests); the composition root is the only file that reads Worker bindings; `prisma/` is copied from RukenApp unchanged and only added to; `packages/ruken/` is the CLI; `cloudflare/` holds the Workers beside the app (preview, games, encoder).
- **CI:** `.github/workflows/ci.yml`. The one required check is `gate`. It collects `hooks` (rule-hook tests and `--check`), `actionlint`, `commit-authors` and, from the component library on, the code's `lint`, `typecheck`, `unit`, `build`, `stories (chromium N/6)` (Playwright's image, pinned by digest) and `stories (webkit)` (macOS); each code job passes with "nothing to run" only while there is neither `package.json` nor `src/`. Slice 1 adds Postgres and sizes runs by the lists below. The merge queue is on (`merge_group`).
- **Previews:** `.github/workflows/preview.yml` uploads each pull request's head to the `ruken-preview` Worker with the alias `pr-<number>`. Until slice 1 it serves the component catalogue (`pnpm build` into `storybook-static/`, copied to `cloudflare/preview/site/` as the Worker's static files) once there is a `package.json`, and the placeholder in `cloudflare/preview/` for anything else. Needs `CLOUDFLARE_PREVIEW_TOKEN` and the `CLOUDFLARE_ACCOUNT_ID` variable.
- **Deploys (slice 1):** a `deploy.yml` job deploys `ruken` after green on `main` and runs migrations with `DIRECT_DATABASE_URL`; `gh workflow run deploy.yml -f rollback=<version>` rolls back. Until launch, ruken.io stays on the `ruken-offline` Worker.
- **Sized runs, notes list:** `.md` at the root or under `.claude/`, `.md` and `.txt` under `docs/`. **Media list:** none yet. Everything else runs everything.
- **Commit author:** McThayDT <107786093+mcthaydt@users.noreply.github.com>, set per commit with `git -c user.name=... -c user.email=...`.
