# Owner rules

Every instruction the owner gives, one dated line each, written in the turn it is given (time from `date`), in the owner's words where they are short. Every session loads this file. A rule that changes how work runs also goes into the owner's own rule-change pull request that turn.

- 2026-12-04 21:53 UTC: "let's just do a fresh restart entirely ... we work in order this time strictly, ask as many cards as possible".
- 2026-12-04 22:03 UTC: "I'm looking for a detailed roadmap by slice with already completed tasks marked off, we stick to plan relentlessly" (the spec's section 12).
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
- 2026-12-04 23:06 UTC (card): the feed follows direction A, "Reels, clear glass"; every other player screen follows its look.
- 2026-12-04 23:09 UTC: "Roll back a bit, phone landscape and computer are ugly, let's fix that first" (the feed's phone landscape and computer layouts are redone before more screens).
- 2026-12-04 23:17 UTC: "use icons when we can use icons - feed, you, and add submit should be icons" and "on landscape, we should use a horizontal video not portrait" (Feed, You and a new + to add a game are icon-only; sideways layouts show a wide 16:9 clip).
- 2026-12-04 23:23 UTC: on a computer the feed clip fills the whole screen, like phone landscape.
- 2026-12-04 23:24 UTC (card): phone portrait feed puts Sound top left and More or less like this under a … button.
- 2026-12-04 23:26 UTC: the phone portrait … button opens a panel from the bottom with the More or less like this rows, not a small menu.
- 2026-12-04 23:27 UTC: Share opens a panel like More or less like this, shown over the feed at every size.
- 2026-12-04 23:27 UTC: rounded buttons and panels get our own custom corner curve, so Ruken does not look like other apps.
- 2026-12-04 23:31 UTC (card): corners are squircles everywhere (buttons, bars, tiles, panels).
- 2026-12-04 23:33 UTC: nothing native: our own share panel (More ways included), clip/photo viewer and scrollbars.
- 2026-12-04 23:34 UTC: panels and sheets use the original Ruken felt green, not near-black.
- 2026-12-04 23:38 UTC: Play follows Xbox Game Pass: a small edge tab that opens into a sidebar; the tab can be dragged along the edge or to the other side.
- 2026-12-04 23:42 UTC: Play tab is just the R, short and more see-through; no logo in the sidebar; sidebar carries Game Pass-style options (sound, full screen, touch buttons, start over, report a problem).
- 2026-12-04 23:52 UTC (card): apply Fable's Play critique but keep the small see-through R tab: compact green card, Keep playing as the one main action, no X or Leave game.
- 2026-12-05 00:00 UTC: Play card drops Touch buttons, Like, Save and Share; add Reviews.
- 2026-12-05 00:02 UTC: the clips screen is called "feed". Play card goes to the Game page; there is a game page with everything a Steam page has, plus itch.io-style maker customization.
- 2026-12-05 00:03 UTC: tapping the clip in the feed (not Play) opens the game page.
- 2026-12-05 00:05 UTC: at build time, anime.js micro-animations and page transitions everywhere; native-app feel with gamepad support.
- 2026-12-05 00:07 UTC: buttons must never overlap content (More ways panel fixed).
- 2026-12-05 00:08 UTC: password hint reads "At least 8 characters".
