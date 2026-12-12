# Implementation audit: component CI and preview (unit A), cycle 1

- Task: the one review of pull request 77 (unit A of the component library spec, lane 3). Reviewer: Fable 5.2, medium.
- Last commit: examined ad84f3a (the pull request's head), 2026-12-12 07:46 UTC.
- Next step: none for this reviewer unless the builder fixes a nit and asks for a recheck; the live-state file goes before the merge.
- Open decisions: none.

**ad84f3a PASS** (0 important, 7 nits)

Prompt: Audit all of your work for completeness, consistency, cohesion, and harmony, both within itself and relative to the spec and relative to the codebase. Assume nothing. Verify everything. Investigate any incomplete implementations or incomplete integrations. Do your best work.

## What was read

`REVIEW.md` and `docs/superpowers/features.md` from `main` (a63405a; the feature map has no journey this diff touches). The spec `docs/superpowers/specs/2026-12-12-component-library-design.md` (unit A's row, criteria 11 and 12, Edge cases, the owner's 07:27 UTC card) and the three plan audits (N6 and N8 closed in cycle 2, PASS in cycle 3). The diff `a63405a...ad84f3a`: `ci.yml`, `preview.yml`, `cloudflare/preview/` (`.gitignore`, `placeholder.js`, `wrangler.jsonc`), the live-state file and one line in `owner-rules.md`. The pull request body (Lane, Acceptance criteria, Reaches, Checks run), `history.md` Standing permissions, `this-repo` and `release`.

## Acceptance criteria

| Criterion | What ran | Result |
| --- | --- | --- |
| `lint`, `typecheck`, `unit`, `build`, `stories (chromium N/6)`, `stories (webkit)` exist; each in `gate`'s `needs`, its result checks and its edited-body list | Read `ci.yml`; the run at ad84f3a made exactly those 11 check names; the gate's log reads `code=success stories=success stories-webkit=success`; the edited-body lookup run by hand for all 13 names returned `success` for each | PASS |
| Chromium on Linux in the 6 pieces of Settings, in Playwright's image pinned by digest; WebKit on macOS | The job log pulls `mcr.microsoft.com/playwright@sha256:34fd3848...9bbe`; the registry answers that same digest for the tag `v1.66.0-noble`; the WebKit job's log names the image `macos-26-arm64` | PASS |
| Each code job prints that there is nothing to run and passes only with neither `package.json` nor `src/`; fails with `src/` and no `package.json` (criterion 11, N6) | The step's script run in four folders: neither exits 0 with `has=false`; `src/` only exits 1 with the error; `package.json` only and both exit 0 with `has=true`. In CI every new job's "Is there code yet?" step succeeded and its run steps were skipped; the logs of `lint`, `stories (chromium 3/6)` and `stories (webkit)` print "No package.json yet, nothing to run." | PASS |
| The preview serves the built catalogue as static files when `package.json` exists, else the placeholder (criterion 12, the owner's card) | `wrangler deploy --dry-run` of the config (wrangler 4): an empty `site/` reads 0 files, a one-file `site/` reads 1 file, both "No bindings found"; a missing `site/` is an error, and `preview.yml` always makes the folder. The pull request's own link answers 200 with the placeholder and "Pull request 77 at ad84f3a" | PASS for the placeholder path; the catalogue path first runs on unit B1, as the spec says |
| No retry, no `continue-on-error`, no skipped test; failure pictures to GitHub's artifact storage, 7 days | Searched both workflows: no retry and no `continue-on-error`; one CI run at ad84f3a, attempt 1; `upload-artifact` with `retention-days: 7` only on failure | PASS |
| The owner's 07:27 UTC card line in `owner-rules.md` | Read the line; it matches the card recorded in the spec's Settled list | PASS |
| Lane 3 needs | Plan audit PASS (cycle 3, 605f3ee); this review; standing permission of 2026-12-04 22:42 UTC for CI workflow changes (`history.md`); the owner's card for the preview Worker's config, which adds no binding | PASS |

Pinned actions checked against their tags: `checkout` 3d3c42e is v7.0.1, `setup-node` 8207627 is v7.0.0, `upload-artifact` cf430e0 is v7.0.2. Every commit on the branch is authored and committed by McThayDT, carries a `Checked:` line and no trailer. The body ends "Requested by **McThayDT**" before the proxy's footer.

## Reaches

Graphify (`RukenApp/Ruken`, index at e4b2fdc): `placeholder.js` exports `fetch()` and has no neighbour files; `gate` in `ci.yml` and the `preview` job are read by nothing else in the repo but the workflows themselves. No exported symbol changes (the `placeholder.js` change is a comment). A text search finds one more mention, `.claude/skills/this-repo/SKILL.md` (nit 2). The body's `## Reaches` is complete.

## Edge cases

| Case | What ran | Result |
| --- | --- | --- |
| Leaving mid-request | The diff holds no screen, request or command; there is nothing a person can leave. Nothing could run | Not applicable |
| Slow or failed network | Same: no request in the product. For CI, a failed install or build ends its step, so the job fails and the gate's `test` fails (read, and the missing-folder dry run above shows the upload stops on an error); no step retries | Not applicable to the product; PASS for CI |
| The smallest phone | The served preview page loaded in Chromium at 360 by 640: scroll width 360, scroll height 640, state `ready` | PASS |
| WebKit | CI job `stories (webkit)` at ad84f3a on `macos-26-arm64`: success, printing that there is nothing to run. No page changed, so there is nothing for WebKit to draw yet | PASS (the job runs; its tests first run on unit B1) |

## CI at ad84f3a

Read at 2026-12-12 07:46 UTC, every job ended, one run each (CI 48948355785, Preview 48948355742), attempt 1: `hooks` success, `actionlint` success, `lint` success, `typecheck` success, `unit` success, `build` success, `stories (chromium 1/6)` to `6/6` success, `stories (webkit)` success, `commit-authors` success, `gate` success, `preview link` success. None was not green, so no failure log was read.

## Findings

None is Important. Each nit is fixed when its file is next touched, or in this pull request if the builder chooses.

1. UNIT: `docs/superpowers/live/claude-component-ci-17970613024463.md`. TAG: Nit. REQUIREMENT: CLAUDE.md, Live state in a file. REASON: the file is still on the branch, its title names another branch (`claude/project-thread-5ffztf`) and its last commit (38c2e7f) is not on this branch. EVIDENCE: the file at ad84f3a; `git log` of the branch. EXPECTED: deleted before the merge. FIX: delete that one file.
2. UNIT: `.claude/skills/this-repo/SKILL.md`. TAG: Nit. REQUIREMENT: CLAUDE.md (a repo's CI goes in its `this-repo` skill). REASON: its CI line still says the gate collects only `hooks`, `actionlint` and `commit-authors` until slice 1, and its Previews line says the preview is only the placeholder. EVIDENCE: lines 12 and 13. EXPECTED: both lines say what this pull request built. FIX: those two lines only (the edit takes this change's lane).
3. UNIT: `.github/workflows/preview.yml`. TAG: Nit. REQUIREMENT: none written; least access. REASON: `GH_TOKEN` (pull requests and deployments: write) is set for the whole job, so the new step that installs and builds the pull request's code can read it; only the last step uses it. EVIDENCE: the job's `env` block and the "Build what the preview shows" step. EXPECTED: the token reaches only the step that posts the link. FIX: move `GH_TOKEN` from the job's `env` to the "Put the link where people look" step; `preview.yml` only.
4. UNIT: `.github/workflows/ci.yml`, `stories` and `stories-webkit`. TAG: Nit. REQUIREMENT: `release` (installs cached; nothing a job can be given ready-made is installed in it). REASON: the catalogue is built nine times a run (`build`, six pieces, WebKit, the preview) and no install is cached. EVIDENCE: `pnpm install` and `pnpm build` in each job. EXPECTED: built once and handed on, or cached. FIX: when the sized runs land in slice 1; `ci.yml` only.
5. UNIT: `.github/workflows/ci.yml`, `stories` and `stories-webkit`. TAG: Nit. REQUIREMENT: unit A's row (a failure in B1's first run that is A's needs a new lane 3 pull request if it changes a workflow). REASON: these two jobs do not install bun, and every job takes pnpm from corepack, so B1 must keep `pnpm build` and the Playwright config free of bun, set `packageManager` to a pnpm 10 version, pin `@playwright/test` to 1.66.0 to match the image, and build into `storybook-static/`. EVIDENCE: the jobs' run steps; `cp -R storybook-static/.` in `preview.yml`. EXPECTED: B1's brief names these four. FIX: none here; a note for B1.
6. UNIT: `cloudflare/preview/placeholder.js`. TAG: Nit. REQUIREMENT: none written. REASON: once the catalogue is served, a missing file answers 200 with the placeholder page, so a broken link in the catalogue looks like a page. EVIDENCE: `/assets/nope.js` on the preview answers `200 text/html`. EXPECTED: 404 for a path that is not `/`. FIX: `placeholder.js` only, when next touched.
7. UNIT: `.github/workflows/ci.yml`, `stories`. TAG: Nit. REQUIREMENT: `release` (shards filled by the test times `main` records). REASON: the pieces are Playwright's own `--shard`, split by count. EVIDENCE: the run step. EXPECTED: as written once there are times to fill by. FIX: with the sized runs in slice 1.

## What did not run

The code path of every new job (install, lint, typecheck, unit tests, build, the browser tests) and the catalogue upload: there is no `package.json` yet, and the spec sends their first run to unit B1's pull request. The gate's edited-body branch did not run in CI on this commit (no edit event); its lookup was run by hand as above.
