# Implementation audit: component CI and preview (unit A), cycle 2 recheck

- Task: recheck of the fix diff on pull request 77 by the same reviewer (Fable 5.2, medium).
- Last commit: examined a295513, 2026-12-12 07:50 UTC.
- Next step: none for this reviewer; the pull request merges on green.
- Open decisions: none.

**a295513 PASS** (0 important)

Read: only the fix diff `dfec920...a295513` (cycle 1 is `2026-12-12-component-ci-1-implementation-audit.md`, ad84f3a PASS).

| Nit from cycle 1 | The fix | Result |
| --- | --- | --- |
| 1. Stale live-state file | `docs/superpowers/live/claude-component-ci-17970613024463.md` deleted | Closed |
| 2. `this-repo` CI and Previews lines | Both lines now name the new jobs, the empty-pass rule and the catalogue on the preview; the `hooks` job (rules `--check` and the hooks' tests) is green | Closed |
| 3. `GH_TOKEN` for the whole preview job | Removed from the job's `env`, set only on "Put the link where people look". Every `gh api` call in `preview.yml` is in that step (lines 107 to 126); the `preview link` job at a295513 succeeded and the body's Preview line names a295513, so the step still writes with the token | Closed |

Nits 4 to 7 stay as written (slice 1, unit B1, or when the file is next touched). The fix adds nothing else.

## Edge cases

Unchanged by the fix diff: no screen, request or page changed; cycle 1's table stands.

## CI at a295513

Read at 2026-12-12 07:50 UTC, every job ended: `hooks`, `actionlint`, `lint`, `typecheck`, `unit`, `build`, `stories (chromium 1/6)` to `6/6`, `stories (webkit)`, `commit-authors`, `gate` and `preview link`, all success. None was not green.

## What did not run

As in cycle 1: the code path of the new jobs and the catalogue upload first run on unit B1.
