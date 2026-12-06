# Owner rules

Every instruction the owner gives, one dated line each, written in the turn it is given (time from `date`), in the owner's words where they are short. Every session loads this file. A rule that changes how work runs also goes into the owner's own rule-change pull request that turn.

- 2026-12-04 21:53 UTC: "let's just do a fresh restart entirely ... we work in order this time strictly, ask as many cards as possible".
- 2026-12-04 22:03 UTC: "I'm looking for a detailed roadmap by slice with already completed tasks marked off, we stick to plan relentlessly" (now section 1 of `plan.md`).
- 2026-12-04 22:03 UTC: "we use software design patterns and architecture patterns wherever possible".
- 2026-12-04 22:05 UTC: "we design it tablet portrait, phone portrait, phone landscape, desktop landscape; in that order".
- 2026-12-04 22:24 UTC: "Let's use as many external services as possibles ... if something else can do it, let them do it".
- 2026-12-04 22:30 UTC: "Build the component library before developing as well, we need to have much more consistency next iteration".
- 2026-12-04 22:33 UTC: "remember our reference is Linktree, Instagram Reels, and Xbox Game Pass, we should borrow from there whenever possible; if they do it, we do it how they do it".
- 2026-12-04 22:39 UTC: "Set up Ruken V2 with this kit and run it" (kit v15, apps), with the approved spec as the product source of truth.
- 2026-12-04 22:41 UTC: "It should be in the Ruken organization" (the new repo).
- 2026-12-04 22:41 UTC (card): every commit is authored by McThayDT with the GitHub no-reply email.
- 2026-12-04 22:42 UTC (card): new spend is $0; PostHog EU and Sentry on free tiers; any new charge is asked first.
- 2026-12-04 22:42 UTC (card): index the new repo in Graphify.
- 2026-12-04 22:43 UTC: "Oh it looks like we don't have a Ruken organization, let's create one and move everything over".
- 2026-12-04 22:45 UTC (card): the organization's login is `ruken-io`.
- 2026-12-04 22:45 UTC: "use claude for chrome to do all that, I'll do the owner commands when everything is ready for me to paste" (web steps are done in the browser; the owner's commands come once, paste-ready, with no secret prompts).
- 2026-12-04 22:55 UTC: "Rename the old RukenApp to RukenAppV1 and archive private it" (done the same minute: `ruken-io/RukenAppV1`, private and archived; it is still the read-only source to port from).
- 2026-12-05 (card, before 07:02 UTC): cloud sessions open pull requests through the REST API (`gh api -X POST …/pulls`), with the hooks applying the same body, draft and open-limit checks as `gh pr create`.
- 2026-12-05 16:32 UTC: "I don't like V1 features plan as a name, it's just our plan; let's have one master plan document and we stick to it" (`docs/superpowers/plan.md`). Maker studio is the next mockup topic ("we need to create that page next"). Achievements on a new game just say "New".
- 2026-12-05 16:42 UTC: "maker studio should be the combination between game submission and post-game creation, game submission was mostly solved with V1".
- 2026-12-06 14:40 UTC: "v18 is good enough" (the claude-md-kit copy at v18 is enough; the four PR 3 review hook follow-ups, findings 4, 5 and 6 and nit 2, are dropped from the queue and not done).
