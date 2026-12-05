# Queue

The work list, in roadmap order. The coordinator reads it on every wake and starts the next item whose wait is met whenever a writer place is free. One line per item: what it is, its lane, what it waits on, and where it stands (waiting, building, in review, merged).

| Item | Lane | Waits on | Status |
|---|---|---|---|
| Setup: kit, spec, CI gate, hooks, preview placeholder, scheduled tasks (task 1) | 2 | owner's repo commands | merged ([PR 1](https://github.com/ruken-io/Ruken/pull/1)) |
| Mockups of the player screens, tablet portrait first (task 2, spec 12) | 1 | setup merged | building |
| Component library on Bits UI + Storybook, with the gamepad layer (task 3) | 2 | owner's mockup picks | waiting |
| Slice 1: Base (Worker, prisma copied, CI matrix, previews, deploy, PostHog, Sentry, test kit, seed, rollback) | 3 | component library approved | waiting |
| Slice 2: Feed, signed out (ranker port, MP4 player, encoder to MP4, re-encode, share link, offline, search) | 3 | slice 1 merged | waiting |
| RukenPrivate's worker type check pointed at the new repo (spec setup step) | 3 | slice 2 brings ranker.ts, public-ranker.ts, lib/clock.ts, lib/random.ts | waiting |
| Slice 3: Accounts and play (with the Play card, the game page, and the $0 membership with its payment flow) | 3 | slice 2 merged | waiting |
| Slice 4: Makers (submission port, review, /api/v1 games, Make it yours, playtests) | 3 | slice 3 merged | waiting |
| Slice 5: Actions, Followed, sends, Your turn, wishlist, reviews | 2 | slice 4 merged | waiting |
| Slice 6: Launch (legal pages, ruken.io switch, RukenApp archived) | 3 | slice 5 merged and 20 green runs on main | waiting |
