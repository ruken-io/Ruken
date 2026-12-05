# Queue

The work list, in roadmap order. The coordinator reads it on every wake and starts the next item whose wait is met whenever a writer place is free. One line per item: what it is, its lane, what it waits on, and where it stands (waiting, building, in review, merged). No slice starts before the mockups of its topics are approved (owner, 2026-12-05 07:47 UTC); the topics and what each still needs are in `docs/superpowers/specs/2026-12-05-v1-features-back.md`.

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
| Mockups of every V1 feature, one page per topic (13 topics, `specs/2026-12-05-v1-features-back.md`); each topic is done before its slice starts | 1 | nothing; runs beside the build | waiting |
| Slice 7: People (player pages, friends' activity, block, mute, restrict, settings) | 3 | slice 6 merged; Social, and You, library and settings mockups approved | waiting |
| Slice 8: Staff (admin portal, authenticator sign-in, AI review and appeals, reports queue, image and link checks) | 3 | slice 7 merged; Staff mockups approved | waiting |
| Slice 9: Store (DLC and subscriptions on the game page, buy card, Extras while playing, Ruken hooks and achievements, cancel, membership refunds only) | 3 | slice 8 merged; Store mockups approved | waiting |
| Slice 10: Maker money (splits, ledger, pool, statements, bank, payouts) | 3 | slice 9 merged; Maker money mockups approved | waiting |
| Slice 11: Texts, help and apps (notices by text, help chat, phone and computer apps, store purchases, push) | 3 | slice 10 merged; Texts and Apps mockups approved | waiting |
| Slice 12: Public launch (carriers and app stores say yes; wishlisters told) | 3 | slice 11 merged | waiting |
| Hooks: read the pull request body the call really sends (end a heredoc only on the shell's exact line, refuse a body file an earlier command in the same call writes, keep a `cd` inside `( )` there); from the [PR 3 review](https://github.com/ruken-io/Ruken/pull/3#issuecomment-7433970324), finding 4 | 3 | nothing | waiting |
| Hooks: judge `gh api` writes to this repo's `pulls`, `merges` and `git/refs` from any folder, and resolve or refuse `repositories/<id>/…`; PR 3 review, finding 5 | 3 | nothing | waiting |
| Hooks: decide whether `eval`, `bash -c` and `curl` to api.github.com are read or refused; PR 3 review, finding 6 | 3 | nothing | waiting |
| Hooks: a refused REST create names `-F body=@file` and `-F draft=true`, not `--body` and `--draft`; PR 3 review, nit 2 (done when `rules.mjs` is next touched) | 3 | nothing | waiting |
