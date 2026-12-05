# Ruken fresh start: design

Started 2026-12-04 21:54 UTC. Portable: this file stands on its own after the old repos and project are archived.
Written one section at a time, in order. Each owner answer is quoted with its time. **Approved by the owner on 2026-12-04 at 22:35 UTC.**

## Sources: where the old code is
Everything this spec says to "port", "copy" or "keep" comes from two repos. The new project needs read access to both (setup step 1).
- **mcthaydt/RukenApp** (public), pinned at `fc1b05c37a8d881c2c0ed75fd501446e98122d1b` (main, 2026-12-04). Port from this commit, not from a later main.
  - Submission flow: `src/routes/make/`, `src/features/make/`, `src/features/games/`
  - Sign-in and accounts: `src/features/accounts/` (better-auth 1.7.7 with the phone-number plugin, Twilio Verify texts in `src/lib/server/text.ts`)
  - Database: `prisma/schema/*.prisma`, `prisma/migrations/` (32 migrations), `prisma.config.ts`
  - CLI: `packages/ruken/`; its API: `src/routes/api/v1/`
  - Glass look: `src/lib/look.css` (tokens `--glass-*`), fonts in `static/fonts/` (Young Serif, Schibsted Grotesk)
  - Legal and About: `src/routes/{about,terms,privacy,cookies,help}/`
  - Feed ranker contract: `src/features/feed/ranker.ts`; sends: `src/features/sends/`; moderation: `src/features/moderation/`; consent: `src/features/consent/`
  - Cloudflare: `wrangler.jsonc`, `cloudflare/` (worker.js, crons.js, encoder/, games/, preview/), `.github/workflows/` (ci, deploy, preview)
- **mcthaydt/RukenPrivate** (private), at `30a85f9e0f17f8ad53cdfecb0e696756888a1950`: the feed worker in `worker/` (Worker `ruken-private`), feed notes in `feed/`, brand files in `brand/` (the "current branding" of owner note 1).

## Infrastructure inventory (names only, never secret values)
| What | Name or id | New app |
|---|---|---|
| Domain | ruken.io | reused |
| Main Worker | `ruken` (env production) | reused, new code |
| Database | Neon Postgres, via Hyperdrive `eb64483c638e4f5eab2ce9dd1b7ea081`; migrations use `DIRECT_DATABASE_URL` | reused |
| Game files | R2 bucket `ruken-games`, served by Worker `ruken-games` (route in secret `GAMES_ROUTE`) | reused |
| Video | Cloudflare Media binding `MEDIA`; encoder container `ClipEncoder` (Durable Object `ENCODER`) | reused, encoder changed to MP4 |
| Feed ranker | service binding `PRIVATE` → Worker `ruken-private` (RukenPrivate) | reused |
| Previews | Worker `ruken-preview`, R2 `ruken-preview-games`, Hyperdrive `ruken-preview`, Neon branch `preview` | reused |
| Worker secrets (read from the old code's `requireEnv`/`optionalEnv`) | Sign-in: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`. Jobs: `JOBS_SECRET`. Play: `PLAY_PASS_SECRET`, `GAME_ADDRESS_PATTERN`. Site: `SITE_ORIGIN`, `PATH_HOST`. GitHub connect: `GITHUB_APP_ID`, `GITHUB_APP_SLUG`, `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET`, `GITHUB_APP_PRIVATE_KEY`. Texts: `TWILIO_ACCOUNT_SID`, `TWILIO_API_KEY`, `TWILIO_API_SECRET`, `TWILIO_ACCOUNT_SERVICE`, `TWILIO_NEWS_SERVICE`, `TWILIO_VERIFY_SERVICE`, `TEXT_ALLOWLIST`. Email: `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_ALLOWLIST`. Other: `ENCODER_URL`, `FEED_PUBLIC`, `PARENT_ASK_LIMITS`. Money (unused in v1): `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_LIVE`, `STRIPE_API_BASE` | reused on the same Worker; setup checks the real list with `wrangler secret list --name ruken` |
| GitHub secrets | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_PREVIEW_TOKEN`, `DIRECT_DATABASE_URL`, `GAMES_ROUTE` | set again on the new repo |
| Texts | Twilio (messages and Verify) | reused |
| Email | Resend | reused |
| GitHub connect | the GitHub App behind `GITHUB_APP_*` | reused |
| Analytics | PostHog, EU cloud (project key) | new, owner creates the project |
| Errors | Sentry (DSN) | new, owner creates the project |

## 0. Decided so far
- 2026-12-04 21:53 UTC, owner: "let's just do a fresh restart entirely, let's archive this github repo and all that ... we work in order this time strictly, ask as many cards as possible".
- 2026-12-04 21:53 UTC, owner's card answer (as passed on by the coordinator): keep the database and the CLI. The new app uses the existing Neon data and the prisma/ schema and migrations as they are, and keeps /api/v1 working the same for the `ruken` CLI.
- 2026-12-04 21:54 UTC, owner: "put the design spec in the new repo". It is drafted here until the new repo exists, then committed there as its first content.
- 2026-12-04 21:54 and 22:00 UTC, owner: RukenApp is archived when the new app launches, not before. RukenPrivate stays open (it keeps the learned feed worker).

## 1. Product scope and goals

**In short:** the first release is the core loop. Signed out, anyone swipes game clips. Tapping Play asks them to sign in (phone and password), then the game plays in the browser. Makers have a page (the Linktree part) and add games through the ported submission form or the CLI. The feed keeps the learned ranking from RukenPrivate. Offline play gets its groundwork only. The database and the CLI are kept as they are.

**Not in the first release:** payouts, actual offline play (membership with a $0 price, its payment flow, playtests and wishlist were moved in at 00:10 UTC on 12-05; see section 3). (Sends were moved in at 22:03 UTC; see section 3.) Each comes back later as its own piece.

**Anti-goals** (my proposal, from the first build's lessons): a release that works on Chromium but stalls on a Safari phone; tests that pass only sometimes; a feed that swaps clips while someone scrolls; a tap that saves after the screen has already moved on.
- 2026-12-04 21:55 UTC, owner (card): **core loop first.** The first release is: swipe game clips, tap Play, play in the browser, and maker pages (the Linktree part). Money (membership, payouts), playtests and the rest come back later (sends are in the first release, section 3), one at a time, each on the proven base.
- 2026-12-04 21:55 UTC, owner (card): **an account to play, not to watch.** Anyone can swipe the feed signed out. Tapping Play asks a signed-out person to sign in first, then goes straight on to the game. 2026-12-04 22:33 UTC, owner (card): **every live game is free to every signed-in person** in the first version. The old play-pass check (`src/features/play/passes.ts`, `PLAY_PASS_SECRET`) is kept, but every signed-in person is given a pass, so membership can slot in later.
- 2026-12-04 21:55 UTC, owner (card): **sign in with phone number and password, as now.** Existing accounts in the kept database keep working; a text goes out only at sign-up and for a password reset.
- 2026-12-04 21:56 UTC, owner (card): **makers add games with a web form and the CLI.** A simple form on the site (game file, clip, name, whether it plays offline). The `ruken` CLI keeps working for anyone who prefers it.
- 2026-12-04 21:56 UTC, owner (card): **offline play is groundwork only.** The form asks whether a game plays offline, and games are stored so they can be downloaded later. Actually playing offline (downloads locked to the app) is a later release. 2026-12-04 22:24 UTC, owner (card): **ask, then check.** The form asks "Does your game work with no internet?"; at review, Ruken scans the game's files for outside web addresses and flags a mismatch to staff. Stored now: the maker's answer, the check's result, and the game's file list with sizes (what a later download needs).
- 2026-12-04 22:00 UTC, owner (card): **keep the learned feed.** The private ranking worker (`ruken-private`, which learns what each person likes and is called by the app over a Cloudflare service binding) carries over. 2026-12-04 22:00 UTC, owner: "ruken private can stay unarchived". The worker stays in RukenPrivate, which stays open; only its type check moves from cloning RukenApp to cloning the new app repo. **Only RukenApp is archived at launch.**
- 2026-12-04 21:56 UTC, owner: "we can port our game submission, that was perfect". **The maker submission flow is a port, not a redesign.** The old app's `/make` screens (new game, its questions, check, agreement, play-test, take off, throw away, GitHub connect) and their code (`src/routes/make/`, `src/features/make/`, `src/features/games/`) are copied over and kept working as they are, restyled only where the glass look needs it. Anything it leans on that is outside the first version (for example playtesters) is left out, not rebuilt. The offline question is added to it.

- 2026-12-05 07:47 UTC, owner: "Let's bring back our v1 plan to build everything we said we would, our issue was we didn't mockup beforehand." **Every feature Ruken V1 approved comes back into this plan** (`docs/superpowers/specs/2026-12-05-v1-features-back.md` lists each one, where it now sits in section 12, and whether it has a mockup). Where V1 and a newer owner decision in this spec differ, the newer decision stands. **No feature is built before its screens are mocked up and the owner has looked at them**, one mockup page per topic. This widens "Not in the first release" above: payouts, the store (DLC and subscriptions), the admin portal, texts, the help chat and the apps now come before the public launch, as in V1; ruken.io still switches to the new app after slice 5 (22:01 UTC).
## 2. Who it is for and what success looks like
- 2026-12-04 22:33 UTC, owner: "remember our reference is Linktree, Instagram Reels, and Xbox Game Pass, we should borrow from there whenever possible; if they do it, we do it how they do it". **Reference rule:** the maker page follows Linktree, the feed follows Instagram Reels, and playing and the gamepad follow Xbox Game Pass. Where one of them already does something we need, we copy how they do it, and each mockup and component says which reference it follows.
- Players: anyone with a phone, tablet or computer who wants to swipe game clips and jump into a game. Makers: web game makers who post clips and need somewhere good to send people.
- 2026-12-04 22:01 UTC, owner (card): **the new app takes over ruken.io once the core loop is steady.** That means swipe, play, sign-in and the maker form work on phone, tablet and computer, Safari included, with tests passing every time. Then ruken.io switches to the new app and RukenApp is archived.
## 3. Screens and journeys
- Look, 2026-12-04 21:55 UTC, owner: "I'd like us to lean heavy into the glass look as well, we can keep that." The old app's glass look is kept and pushed further.
- 2026-12-04 22:01 UTC, owner (card): **the player screens (feed, maker page, You page; there is no separate game page, see 22:05 below) are redesigned fresh**, in a heavier glass look, with mockups for the owner to pick from before they are built. The maker submission flow is still a port (section 1). The owner's notes still apply to the new design: current branding in the in-game sidebar, equal-size items in the top middle bar, the right bar lined up on phones.
- 2026-12-04 22:02 UTC, owner (card): **tapping Play opens the game right there.** The clip grows into the game, full screen. A small glass bar lets the player leave, see the maker, or go back to swiping.
- 2026-12-04 22:02 UTC, owner (card): **a maker's page has links and game tiles.** Name, picture and a short line on top, then big buttons for their links (Discord, itch.io and so on), then a tile per game that plays its clip and opens the game.
- 2026-12-04 22:02 UTC, owner (card): **each clip keeps everything the old feed had:** Play, Like, Save, Repost, Share, and "More or less like this", plus the feed tabs and search on top. In the old app the tabs were Fresh, Followed (makers you follow) and Your turn (games friends sent you), stepped through by swiping sideways. A signed-out person who taps any of these is asked to sign in first. Exception, 2026-12-04 22:34 UTC, owner (card): **Share works signed out**: it opens the device's share menu or copies the link. Sending to friends inside Ruken still asks to sign in.
- 2026-12-04 22:03 UTC, owner (card): **sends come into the first version**, so all three tabs work: Fresh, Followed, Your turn. This updates section 1: sending a game to a friend is in the first release. The old Your turn Remove race is designed out (section 11, actions are confirmed by the server before the screen moves on).
- 2026-12-04 22:04 UTC, owner (card): **the You page holds your games and your account.** Saved, liked and sent games as tiles, then name, phone, password, computers (the CLI's keys) and sign out. Makers also see My games, which links into the ported submission flow.
- 2026-12-04 22:04 UTC, owner (card): **About, Terms, Privacy, Cookies and Help are ported as they are**, words unchanged, in the new glass styling. About lists only what the first version does.
- 2026-12-04 22:05 UTC, owner (card): **a shared link opens that game's clip at the top of the feed**, with a big Play button; swiping carries on into the rest of the feed. There is no separate game page.
- 2026-12-04 22:16 UTC, owner (card): **staff review every game before it goes live, ported as it was.** A sent game waits until staff accept it (old `/jobs/review`, decision day, `src/features/games/review*.ts`), and players can report a game (old `src/features/moderation/`, the Report sheet). Same rules as the old app; staff come from the existing `StaffAssignment` table.
- 2026-12-04 22:17 UTC, owner (card): **the age rules are ported as they were.** Sign-up asks for a birth date; only the date of the 18th birthday is kept (`User.adultOn`); under-13s can't join. Under-18s get the learned feed only after a parent says yes through a texted link (old `/parent/[token]`, `src/features/feed/parent-asks.ts`). (The owner's tap was on a card that described the parent step loosely; the port is of the old behaviour exactly.)
- 2026-12-04 22:17 UTC, owner (card): **account deletion is ported as it was.** "Delete my account" on the You page starts a 14-day wait (signed out everywhere; signing in again undoes it). After it, the daily purge job removes the person's details and leaves a tombstone (old `src/features/accounts/deletion.ts`, `/jobs/purge-accounts`).
- 2026-12-04 22:17 UTC, owner (card): **sends go to friends, as before.** A friend is someone you follow who follows you back (old `src/features/sends/who.ts`). Their faces show in the Share sheet; a sent game lands in their Your turn tab. No text goes out. The daily send limits come from RukenPrivate's `sendLimits()`.
- 2026-12-04 22:18 UTC, owner (card): **Repost and More or less like this work as they did before.** Repost is a mark (old `src/features/feed/marks.ts`): it is listed on the You page under Reposts and tells the learned feed the person loved it; it does not show to followers. More or less like this opens the taste sheet (old `src/features/feed/taste.ts`, TasteSheet): more or less of a mood, genre, maker or game. The You page's games part therefore lists saved, liked, reposted and sent games.
- 2026-12-04 22:19 UTC, owner (card): **search is ported as it was** (old `src/features/feed/search.ts`): typing finds live games and their makers, up to 20 of each, only among games the feed may show. A game opens its clip at the top of the feed; a maker opens their page.
- 2026-12-04 22:23 UTC, owner (card): **cookie consent is ported as it was** (old `src/features/consent/`): before anything beyond what's strictly needed is kept on a device, a notice asks for a yes; routes that need it wait for that yes (`consentGate`); the Cookies page lets a person take it back.
- 2026-12-04 22:23 UTC, owner (card): **an outside analytics service counts from day one** (clip views, Play taps, plays started, sign-ups, follows, sends). It is a new vendor, so the Privacy and Cookies pages get a line for it (the one change to their ported words), and it only runs after the consent yes.
- 2026-12-04 22:24 UTC, owner (card): **the service is PostHog, EU cloud.** Events: clip viewed, Play tapped, play started, signed up, followed, sent. Funnel: clip → Play → played. A PostHog project key is a new secret (owner sets it up).
- 2026-12-04 22:05 UTC, owner: "we design it tablet portrait, phone portrait, phone landscape, desktop landscape; in that order". Every screen is designed, mocked up and built in that order: tablet portrait first, then phone portrait, phone landscape, desktop landscape.
- 2026-12-04 23:06 UTC, owner (card): **the feed follows direction A, "Reels, clear glass"** (`docs/mockups/player/feed-a-reels.html`). The clip fills the screen and the controls float on it as separate pieces of heavier glass: the Fresh, Followed and Your turn tabs in one bar of equal-size items top middle, Search top right, Like, Save, Repost, Share, More or less like this and Sound down the right, the maker, game name, line and a big Play bottom left, Feed and You at the bottom. Phone portrait drops the wordmark for the tabs; phone landscape moves Feed and You to a column on the left and the actions to two columns; a computer shows the clip as a tall card on its own glow, with a menu on the left and the actions beside it (Reels on a computer). Every other player screen follows this look.
- 2026-12-04 23:09 UTC, owner: phone landscape and computer were not good enough, so they were redrawn before any more screens. Phone landscape: the clip fills the screen, the menu is a small pill top left, the tabs top middle, the maker and Play bottom left, the actions in one row bottom right. Computer: the clip sits in the middle with the menu on the left and the actions beside it.
- 2026-12-04 23:16 UTC, owner: **icons wherever they work**. The main menu is three icon-only buttons: Feed, a + to add a game, and You. **A screen held sideways shows a wide 16:9 clip**, not a tall one; tall clips are for screens held upright.
- 2026-12-04 23:23 UTC, owner: **on a computer the clip fills the whole screen**, as on a phone held sideways: the menu floats top left, the tabs top middle, Search top right, the maker and Play bottom left, the actions in a row bottom right, up and down arrows on the right.
- 2026-12-04 23:24 UTC, owner (card): **on a phone held upright, Sound sits top left and More or less like this moves into a … button** at the bottom of the actions; 23:26 UTC, owner: the … button opens a panel from the bottom with the More or less like this rows, not a small menu. 23:27 UTC, owner: Share opens the same kind of panel, and both panels show at every size (from the bottom when upright, a card in the middle when sideways).
- 2026-12-04 23:31 UTC, owner (card): **corners are squircles** (smooth super-ellipse) on every button, bar, tile and panel, with bigger radii so they read as ours; round buttons become soft squares. Safari and Firefox do not draw `corner-shape` yet, so the build needs a fallback that draws the same shape there.
- 2026-12-04 23:33 UTC, owner: **nothing native**. Share never opens the phone's own share menu: More ways opens our own panel with one button per app (Text message, Email, WhatsApp, Discord, Facebook, X, Reddit, QR code), each opening that app with the link ready. The clip and photo viewer and the scrollbars are our own too.
- 2026-12-04 23:34 UTC, owner: **panels and sheets use the original Ruken felt green**, not near-black.
- 2026-12-04 23:38 UTC, owner: **Play follows Xbox Game Pass**: the game fills the screen and Ruken keeps only a small R tab on the edge. Tapping it opens a sidebar (the game pauses): the game and maker with Follow, Keep playing, Like, Save, Share, Back to clips and Leave game. The tab can be dragged up and down the edge or across to the other side, and the sidebar then opens from that side. This replaces the earlier sidebar and top-bar options.
- 2026-12-04 23:42 UTC, owner: the tab is just the R, short and see-through, and the sidebar has no logo. Following the Game Pass stream menu, the sidebar holds Keep playing; Sound, Full screen, Touch buttons and Start over; Like, Save, Share and Report a problem; Back to clips; Leave game.
- 2026-12-04 23:52 UTC, owner (card): **apply Fable's Play critique, keeping the small see-through R.** The R sits near the top of the edge, clear of thumbs and the score. Tapping it pauses the game and grows a solid felt-green card, only as tall as its contents: Game paused and the name; Keep playing (the one main action); Sound, Full screen, Touch buttons; the maker and Follow; Like, Save, Share; Back to clips; Start over (asks first) and Report a problem as small links. No X and no separate Leave game; the drag tip shows only the first time.
- 2026-12-05 00:00 UTC, owner: **the Play card drops Touch buttons, Like, Save and Share, and adds Reviews** (the game's star rating and review count, opening its reviews). Reviews is new to the product; what a review holds and who can write one is not yet decided.
- 2026-12-05 00:02 UTC, owner: **the clips screen is called "feed"**. The Play card's way out is **Game page**, not back to the feed, and **there is a game page after all** (this replaces "no separate game page"): it has everything a Steam store page has, and the maker can restyle it the way itch.io allows (background, text and button colours, title font, banner). Tapping Reviews on the Play card opens the reviews in the same card (`play.html#reviews`, `game.html`).
- 2026-12-05 00:03 UTC, owner: in the feed, **tapping the clip itself (not Play) opens the game page**.
- 2026-12-05 00:05 UTC, owner, for the build: anime.js micro-animations and page transitions everywhere, a native-app feel, and gamepad support.
- 2026-12-05 00:07 UTC, owner: the More ways panel's back and close buttons overlapped the apps; they now sit in the title row.
- 2026-12-05 00:08 UTC, owner: the password hint says "At least 8 characters".
- 2026-12-05 00:10 UTC, owner: "we need to add wishlist and playtesting back, that's too important, and we can design the payment flow, but we just make it $0 for sub". **Wishlist is added** (new), **playtests come back into the first release**, and **membership and its payment flow are designed and built, with the membership priced at $0**. This changes the scope line above and the after-launch list: payouts and offline play stay later.
- 2026-12-05 00:11 UTC, owner: wishlist, playtests and membership follow **what Ruken V1 did** (V1 specs `2026-11-14-wishlist-before-launch-design.md`, `2026-11-28-playtesting-design.md`, and V1's `/join`), restyled to this look.
- 2026-12-05 00:12 UTC, owner (card): **Reviews in the Play card is a glance**: the score, three top reviews to read, All reviews, a quieter Write a review and Keep playing pinned at the foot. Sorting, Helpful votes and star bars are on the game page only.
- 2026-12-05 00:13 UTC, owner: **no gold in the UI.** It is not in Ruken's palette; stars, accents and badges use the palette's light blue. Gold coins inside a game's own art are fine.
- 2026-12-05 00:14 to 00:15 UTC, owner: **on a solid panel or page the main button is solid blue, not glass.** Glass is kept for controls floating over a clip or a game. It has the same squircle corner as every other main button.
- 2026-12-05 00:18 UTC, owner: **squircle corners on everything that has a corner**, not only buttons and panels.
- 2026-12-05 00:20 UTC, owner: **Play card: the maker sits right under the game name**, then a gap before the rest, the same gap the game page uses. The link reads "Back to game page".
- 2026-12-05 00:33 UTC, owner: **a game not out yet shows its own release date** on its game page (over Wishlist and in the numbers), not "Comes out when Ruken opens". The feed clip shows only Wishlist: no Playtest badge and no date. Everything about playtesting lives on the game page, following V1's flow.
- 2026-12-05 00:34 UTC, owner: **Ruken gets a loading screen**: the wordmark on Ruken green with one bar while the app opens; a game getting ready shows its blurred clip, name, maker and the bar.
- 2026-12-05 00:36 UTC, owner: **the game page is a bento grid**: each part is its own tile, sized by how much it matters. **Badges become achievements**: what you can earn, which you have, and how many players have each.
- 2026-12-05 00:44 UTC, owner: **no old-style numbers.** Young Serif's digits dip and rise, so every number, even in a heading, uses the text font's plain digits. Panels get more breathing room and may scroll; nothing is squeezed to fit one screen, and the phone held upright gets the most room (the Play card's Reviews fills the screen there).
- 2026-12-05 00:58 UTC, owner: the Play card "feels off"; reworked from Fable's critique. It has three groups (the game and maker; Keep playing with Sound and Full screen; Reviews "4.6 · 128 reviews" and Back to game page in one block), one left edge, rows 60px, no outline rings, a quiet filled Follow, and centred underlined links. Sideways: one short card with four equal tiles.
- 2026-12-05 01:02 UTC, owner: no drop shadow under the Play card or its Reviews view.
- 2026-12-05 01:07 UTC, owner: no shadow on icons or words on a solid panel, card or page.
- 2026-12-05 01:08 UTC, owner: the drop shadow under the Play card and its Reviews view stays (replaces 01:02).
- 2026-12-05 07:16 UTC, owner: the feed shows when a game can be playtested.
- 2026-12-05 07:34 UTC, owner: that sign is just the gamepad icon as a badge next to the game name.
- 2026-12-05 07:38 UTC, owner: a talk opens into its thread: the first post, the replies in order (the maker's stand out), Like and Reply, and a reply box.
- 2026-12-05 07:40 UTC, owner: the game page's unmute button is a solid colour tuned to the game's palette (the one exception to glass over the clip); the game's subpages use the game's palette.
- 2026-12-05 07:42 UTC, owner: replies to talk comments must look clearly attached to what they answer; Report is added throughout the app (new feature).
- 2026-12-05 07:47 UTC, owner: game page thumbnails mark screenshots apart from videos; the game page gets a store (DLC and subscriptions, new); the V1 plan comes back in full (everything V1 said it would build), mocked up before it is built; the screens page is split into one page per topic.
- 2026-12-05 08:42 UTC, owner (card): **a game's subscription is a season pass, bought once, never renewing** (as in V1), not a monthly club. Drawn in `game.html#store` as Moss Pass.
- 2026-12-05 08:55 UTC, owner: "No refunds, only refunds for the app itself." **Extras and season passes are never refunded; only Ruken membership can be.** This replaces V1's refund for extras bought in the 14 days before a game comes off. The store and buy card say "Extras can't be refunded".
- 2026-12-05 09:05 UTC, owner: Join Ruken was low effort and off palette; payment goes through Coinflow, which the owner understood to work like Stripe. **Players pay through Coinflow's checkout shown inside our page (its card form in a secure frame, Apple Pay and Google Pay), so card details never reach Ruken and nobody leaves the app.** Join, Pay and You're in are redone in the Ruken palette (join.html). Maker payouts still say Stripe Connect (slice 10) until the owner says otherwise.
- 2026-12-05 09:12 UTC, owner: **Yearly is greyed out until paid plans are turned on; Join and Pay say membership is free only during the public beta; the device line reads "Phone, tablet and computer"; no made-up game count (Ruken does not have 240 games).**
- 2026-12-05 09:14 UTC, owner: Coinflow was picked partly for its crypto options. **Pay offers Pay with crypto beside Apple Pay and Google Pay.** Coinflow turns crypto pay-ins on per merchant on request, and only through its SDK or checkout link; everything settles to USDC.
- 2026-12-05 09:17 UTC, owner: **add a Quarterly plan, greyed out like Yearly until paid plans start.**
- 2026-12-05 09:25 UTC, owner: the crypto button is just "Pay with crypto". 09:29: no "Video 1 of 2" label on the game page clip. 09:30: **the game page's pictures and videos are a scrolling carousel, with no empty space under it.** 09:32: **Like and Save belong to the feed, not the game page.** 09:33: Repost can go on the game page, with a plain repost card for a game reposted without a feed clip.
- 2026-12-05 07:16 UTC, owner: a game page that the maker has not changed uses Ruken's default palette.
- 2026-12-05 07:16 UTC, owner: no glass look, including buttons on a solid background. Card 07:19 UTC: "Only on solid backgrounds": controls floating over a playing clip or game keep the glass.
- 2026-12-05 07:16 UTC: Ruken's own colours already come from Wada's book (Deep Slate Green, Dusky Green, Black, Blue, Glaucous Green, Scarlet); the light blue changes from #7cc4ff to Pale King's Blue #a7d4e4 to stay in it.
- 2026-12-05 07:16 UTC, owner: palettes are made only from combinations in A Dictionary of Color Combinations Vol. 1 (Sanzo Wada).
- 2026-12-05 07:16 UTC, owner: draw the full views of Write a review, All reviews, All talks and All achievements; Fable reviews the changes.
- 2026-12-04 22:06 UTC, owner: "do this in the new claude project, that'll be our 2nd task after setup". The mockups of the redesigned player screens are made in the new Claude project, as its second task, right after setup (roadmap, section 12). This spec records the screens' structure; the mockups settle their look.
## 4. Data
- Kept: the Neon Postgres database, its data, and the prisma/ schema and migrations, copied into the new repo unchanged (section 0).
- **Migration history:** `prisma/migrations/` is copied byte for byte, folder names included, because the live database records which have run. New migrations are only ever added on top; none is renamed, squashed or deleted.
- **Sign-in compatibility:** the new app uses the same library, better-auth 1.7.x with its phone-number plugin, on the same tables (`User`, `Session`, `Account`, `Verification`, `ComputerKey`, `ComputerSignIn`), so existing passwords, sessions and CLI keys keep working. 2026-12-04 22:29 UTC, owner (card): **sign-in stays our own** (better-auth), not moved to an outside service like Clerk.
- **Out-of-scope tables:** the first version's code leaves the money, playtest, launch and pages tables in place and unused (no code reads or writes them). They are dropped only by a later decision. The moderation and sends tables are used or not according to section 3.
- 2026-12-04 22:07 UTC, owner (card): **the new app may change the tables freely**, while the old app is still live. Renames and removals are allowed; the old site may break before launch.
- 2026-12-04 22:07 UTC, owner: "No one uses the app, we can take it down now, I don't care". **The old app can come down now**, and there is no live site to protect. So the new app builds straight against the one Neon database (production), with no copy. A schema change is a normal Prisma migration in the new repo. Neon's point-in-time restore is the undo.
- 2026-12-04 22:08 UTC, owner (card): **site offline now, archive later.** ruken.io goes offline now and RukenApp's deploys stop. RukenApp stays open until launch so it can be ported from. The database is kept. The CLI is down until the new app serves /api/v1.
- 2026-12-04 22:20 UTC, owner (card): **while offline, ruken.io shows a simple Back soon page**: one glass page with the Ruken name and "Back soon", answering every address (so makers' links land somewhere friendly). `/api/v1` answers with a plain JSON error saying Ruken is back soon, so the CLI shows a clear message. **Current state** (reported by the coordinator, checked with curl): since 2026-12-04 22:11 UTC ruken.io is served by the Worker `ruken-offline`, which returns a 503 "Ruken is coming back soon" page on every path and 503 JSON on `/api/*`. The new app replaces it at launch.
## 5. API and the CLI
- The `ruken` CLI (old `packages/ruken`) is kept unchanged and copied into the new repo. It is not published to npm (`npm view ruken` answers 404 on 2026-12-04), though its README says `npx ruken`; publishing stays out of the first version. It talks only to `https://ruken.io/api/v1`: sign-in (start, finish), games (list, one game, send a video), me (and its key), GitHub (repos), and agreement. The new app answers those addresses with the same requests and replies, pinned by contract tests that run the CLI against the app.
- The private feed worker in RukenPrivate is called over the Cloudflare service binding `PRIVATE` (feed `page`, `notes`, `health`). The new app keeps that contract and is what the worker's type check clones. RukenPrivate imports the file by path (`.app/src/features/feed/ranker.ts`) and also calls `sendLimits()` for sends. So either the new app keeps a file at that exact path re-exporting the contract, or RukenPrivate's import changes in the same step that points it at the new repo (roadmap setup). The contract covers `feed.page`, `feed.notes`, `feed.health` and `sendLimits`.

## 6. Hosting and deploy
- 2026-12-04 22:24 UTC, owner: "Let's use as many external services as possibles like we do for automata framework, if something else can do it, let them do it". **Buy over build:** wherever an outside service can do a job, it does, and the app only wires it in. Each swap is recorded below as it is decided.
- 2026-12-04 22:08 UTC, owner (card): **same stack, built cleanly.** SvelteKit on one Cloudflare Worker (`ruken`), Prisma on Neon through Hyperdrive, R2 for game files (`ruken-games`, with its games Worker), Cloudflare Media and the clip encoder container for video. The ported submission code and the CLI's API drop straight in.
- 2026-12-04 22:08 UTC, owner (card): **changes go live automatically after green, with a preview per PR.** Each pull request gets a playable preview link. When it merges and tests pass on main, ruken.io updates by itself.
## 7. Video and play
- 2026-12-04 22:09 UTC, owner (card): **feed clips are short MP4s in a few sizes**, not streamed. The encoder makes plain MP4s at a few qualities (with no start gap, so a clip starts at 0 with no seek), and the app picks one. No hls.js and no streaming seek, which were behind the Safari phone stalls. The encoder (`cloudflare/encoder/`, now an HLS ladder) is changed to make MP4s, and every clip already in R2 is re-encoded once by a one-off job (roadmap slice 2). The HLS files are deleted only after every clip has its MP4s. 2026-12-04 22:26 UTC, owner (card): **keep our own encoder** (not Cloudflare Stream, which the owner judged too expensive; at about $1 per 1,000 minutes watched, a million 15-second views a month would be about $250, while MP4s served from R2 have no bandwidth charge).
- 2026-12-04 22:09 UTC, owner (card): **the video quality setting comes later.** The first version always uses Auto, picking a size from the screen and the connection (and going light on Save-Data). The five-choice setting (Auto, Low, Medium, High, Lossless) comes back after launch, on the You page.
- 2026-12-04 22:10 UTC, owner (card): **clips start muted until one tap.** One tap on Sound turns sound on for every clip after that, until it's turned off again.
- Games keep running as before: each game's files are served from the separate games address by the games Worker, inside a sandboxed frame.
- Crons (my call): kept are the daily account purge and the hourly decision-day job (the ported staff review sends out due decisions with it). Dropped: the money job (out of scope). Replaced: stream-clips, by the MP4 encode trigger when a clip is sent.
- Lessons kept: one feed item id that never changes for the life of a feed page; the player reports its state (loading, ready, playing, stalled, failed), and tests wait on that state.
## 8. Testing
- 2026-12-04 22:10 UTC, owner (card): **Safari (WebKit) browser tests run on Mac runners in CI**, not Linux. Chromium runs on Linux. The device profiles follow the design order: tablet portrait, phone portrait, phone landscape, desktop landscape.
- Rules from the first build (my proposal, open to correction):
  - A test acts only once the screen says it is ready. Each screen and each clip exposes its state (section 11), and tests wait on that state. No fixed sleeps, and no waiting on the clock.
  - One wait budget for the whole suite, set in one place.
  - Phone tests open the app exactly the way a person does (same address, same first screen), set up in one shared fixture.
  - Anything that moves on screen (sheets, the growing clip) reports when it has stopped, and tests wait for that.
  - Unit tests cover each feature's rules through its ports with fakes (no network, no real clock). Contract tests pin /api/v1 by running the real CLI against the app.
  - A flaky test is fixed or deleted, never retried.
  - "Steady" (the launch bar in section 2) means the last 20 runs of the full suite on main all passed, on every layout and both engines.
  - Performance bar (my proposal): the first clip plays within 2.5 s on a mid-range phone over a 4G profile, and the app's own script stays under 150 KB compressed on first load.
  - Accessibility bar (my proposal): every icon button has a spoken name; focus order follows the screen; reduced motion turns off the clip-grow animation; keyboard and gamepad work on desktop (arrows or the stick to move, Enter or A to Play), as the old app did.
  - Error reporting, 2026-12-04 22:27 UTC, owner (card): **Sentry** catches errors from browsers and the Worker, with device, browser and the steps before. Each failed state (a failed save, a failed clip, a failed feed page) is reported with its reason. Sentry is named on the Privacy page.
- 2026-12-04 22:11 UTC, owner (card): **the new app repo is public**, like RukenApp, under the same source-available license (FSL-1.1-ALv2), so the Mac runner minutes are free. Private ranking stays in RukenPrivate.
## 9. Edge cases
Required for every slice (owner rule, 2026-12-04 21:29 UTC): leaving the page mid-request, slow or failed network, small phones, Safari/WebKit.
- 2026-12-04 22:11 UTC, owner (card): **when the connection drops, the feed keeps the clips already loaded and says so.** At the end of what's loaded, a plain glass note says "No connection", with one big Try again button. Taps like Like, Save, Repost and Send wait and go through once it's back (section 11, commands with ids, so nothing is saved twice).
- Leaving mid-request (my proposal): a command already sent finishes on the server; the screen never claims a save it hasn't had confirmed. Coming back shows the confirmed state.
- Slow network (my proposal): every wait has a plain-words state (loading, still loading, failed with Try again). No spinner without an end; after the one wait budget it turns into Try again.
- 2026-12-04 22:12 UTC, owner (card): **the smallest phone is 360 wide.** Every screen fits 360 by 640 and up (iPhone SE 2/3 at 375, small Androids at 360). Tests run at 360 by 640 as the small-phone size.
- Safari: covered by the MP4 choice (section 7) and the Mac runner tests (section 8).
## 10. How work runs
- 2026-12-04 22:12 UTC, owner: "We will initialize the project using the starter prompt on mcthaydt-website, so whatever rules that has". The new project and repo are set up from the starter prompt on the owner's mcthaydt-website, and its rules govern how work runs (reviews, merging, CI). This spec doesn't set its own process; where it says anything about process, the starter prompt's rules win. This spec was written without reading that starter prompt (the repo isn't reachable from here), so setup checks the spec against it and adds anything it requires a spec to hold (for example an acceptance-criteria format).
- 2026-12-04 22:03 UTC, owner: "I'm looking for a detailed roadmap by slice with already completed tasks marked off, we stick to plan relentlessly". The roadmap is section 12. Work follows it in order; a step is ticked only when it is done and checked.

## 11. Architecture and patterns
2026-12-04 22:03 UTC, owner: "we use software design patterns and architecture patterns wherever possible". Each pattern below is named, with the first-build problem it answers and where it lives. These are my calls as the designer, open to the owner's correction.

**Architecture**
- **Hexagonal (ports and adapters).** Each feature's rules are plain TypeScript with no SvelteKit, Prisma or Cloudflare imports. Everything outside (Neon via Prisma, R2, the private ranker over the `PRIVATE` binding, texts, the clip encoder, the clock) is an adapter behind a port. Tests swap in fakes, so unit tests never touch the network or the real clock.
- **Vertical slices.** One folder per feature: `feed`, `play`, `accounts`, `makers` (the ported submission plus the maker page), `actions` (like, save, repost, follow), `sends`, `pages` (About and the legal pages). Each holds its domain, ports, adapters, routes, components and tests. A slice owns its files, so slices can be built side by side.
- **Composition root.** One file per request builds the adapters from the Worker's bindings and hands them to the features (dependency injection by hand, no container library). It's the only place that knows about Cloudflare.
- **Layers inside a slice:** route (SvelteKit load/action, thin) → use case (one function per thing a person does) → domain (rules, no input/output) → ports. Routes never touch Prisma directly.

**Patterns**
- **Repository**: all database access for a slice goes through its repository port; Prisma lives only in the adapter.
- **Strategy**: the feed ranker is one port with two strategies, the private learned ranker (RukenPrivate) and the public fallback, ported from the old `src/features/feed/public-ranker.ts`, used when the private one is unreachable (picked per request by its health).
- **Adapter for video**: one player port over the native `<video>` element playing MP4s. The size picker (Auto) is a small strategy: screen size, connection and Save-Data choose the MP4 size.
- **State machine**: clip playback (loading → ready → playing, or stalled → failed), the feed page (loading → ready → loading more → end, or offline), and every save (idle → sending → saved, or failed). Each machine's current state is written on the screen as a `data-state` attribute. Tests wait on it, never on a clock, and the screen only moves on once the server has confirmed (this fixes the Your turn Remove race and the endless feed spinner).
- **Command, with an idempotency key**: Like, Save, Repost, Follow, Send and Remove are commands with an id made on the device. They are queued while offline and sent once back, and the server ignores a repeat of the same id. The queue lives in memory for the open page; it is written to the device only after the consent yes, so it survives a reload only then. Nothing gets saved twice, and leaving the page mid-send is safe.
- **Observer**: the screens subscribe to the state machines through Svelte stores; nothing reads the DOM to learn state.
- **Value objects**: game slug, maker handle, phone number and feed item id are typed values that validate on creation.
- **Stable identity**: a feed item's id is the game's own id plus the clip's id, and it never changes while that feed page lives. The list is keyed by it, so clips are never replaced under a moving finger (the old `<round>~<slug>` key is gone).
- **Contract tests at every edge**: `/api/v1` (the real CLI runs against the app) and the `PRIVATE` ranker contract (type check shared with RukenPrivate).
- **Design system (tokens + component library)**: one tokens file and one library of glass components, built before features (roadmap task 3). Screens only compose library pieces, so the look stays consistent across slices.
- **Port, not rewrite**: ported code (submission, accounts, review, moderation, sends, marks, taste, search, consent, deletion, the legal pages) keeps its rules, words and tests. What changes is only where it sits: its direct `prisma()` calls move into that slice's repository adapter, and its rules are called through the slice's use cases. A port may rename files and split modules to fit, but may not change behaviour; the old tests, moved over, are the proof.

## 12. Roadmap by slice
Ticked means done and checked. Work follows this list in order, and nothing gets skipped. A step is done when: a journey test drives it the way a person would and passes on all four layouts (tablet portrait, phone portrait, phone landscape, desktop landscape) plus 360 by 640, on Chromium and on Safari's engine; and it covers the four edge cases (leaving mid-request, slow or failed network, small phone, Safari). A slice ends when all its steps are done. Where the starter prompt sets its own acceptance-criteria format, that format wins.

**Slice 0: Design (this spec)**
- [x] Map the old repos and what the new app depends on
- [x] 0. Keep the database and CLI; RukenPrivate stays open; RukenApp archived at launch
- [x] 1. Scope: core loop, account to play, phone and password, web form plus CLI, offline groundwork, learned feed, submission ported
- [x] 2. Who it's for; takes over ruken.io once the core loop is steady
- [x] 3. Screens: redesigned in glass, Play opens in place, maker page, every old feed button, three tabs with sends, You page, legal pages ported, share opens the clip, design order
- [x] 4. Data: live Neon, change freely, old site offline now
- [x] 5. API: /api/v1 and the PRIVATE contract kept
- [x] 6. Hosting: same stack, auto deploy after green, preview per PR
- [x] 7. Video: MP4 in a few sizes, Auto only, muted until one tap
- [x] 8. Testing: Mac runners for Safari, public repo, state waits
- [x] 9. Edge cases: offline feed, 360-wide phones, leaving mid-request, slow network
- [x] 10. How work runs: the starter prompt's rules
- [x] 11. Architecture and patterns
- [x] Strict critique (29 gaps, `2026-12-04-spec-critique.md`); product gaps answered on cards 22:16 to 22:29 UTC; factual gaps filled (sources, infrastructure, migrations, sign-in library, re-encode, schema, criteria, contracts)
- [x] Outside services: PostHog EU (analytics), Sentry (errors); kept our own: encoder, sign-in
- [x] Second strict critique (`2026-12-04-spec-critique-2.md`): 16 gaps, 14 fixed, 2 answered on cards (free play for signed-in people, Share signed out)
- [x] Component library on Bits UI + Storybook, gamepad layer ported; reference rule (Linktree, Reels, Game Pass)
- [x] Owner approves this spec (card, 2026-12-04 22:35 UTC)

**Setup (new Claude project, task 1)**
- [x] Take ruken.io offline: Worker `ruken-offline` serves Back soon since 22:11 UTC
- [ ] Stop RukenApp's deploys from taking ruken.io back (deploy workflow off)
- [ ] New Claude project and new public repo, from the starter prompt on mcthaydt-website
- [ ] This spec committed as the repo's first content
- [ ] RukenPrivate's worker type check pointed at the new repo

**Mockups (task 2)**
- [x] Feed, tablet portrait: directions to pick from (A picked, 23:06 UTC)
- [ ] Feed: phone portrait, phone landscape, desktop landscape
- [ ] Clip grown into the game, with its glass bar
- [ ] Maker page, You page, sign-in and sign-up (with birth date), the offline note, the Share sheet with friends' faces, the taste sheet, the consent notice
- [ ] Done when: 2 to 3 directions for the feed at tablet portrait; then each screen at all four layouts in the picked direction; the owner's pick for each screen is written into section 3 of this spec
- [ ] Every V1 feature mocked up before its slice is built, one mockup page per topic (owner, 2026-12-05 07:47 UTC): the 13 topics in `docs/superpowers/specs/2026-12-05-v1-features-back.md`, each listing what is drawn and what still needs drawing

**Component library (task 3, before any feature is built)**
2026-12-04 22:30 UTC, owner: "Build the component library before developing as well, we need to have much more consistency next iteration".
2026-12-04 22:33 UTC, owner (card): **built on Bits UI** (headless Svelte components: the behaviour, keyboard and focus) **with Storybook** as the browsable catalogue. Ruken adds only the glass look and the gamepad layer.
- [ ] Design tokens from the picked mockups (glass, colours, type, spacing, radii, motion) in one file
- [ ] Every building block the screens use: glass panel, glass button (primary, plain, danger), round icon button, tab bar, bottom nav, sheet, tile (game, maker), clip frame, text field, phone field, birth-date field, toggle, chip, note (offline, error), spinner with an end, consent notice
- [ ] Gamepad and keyboard on every block (owner, 22:33 UTC): Bits UI gives keyboard and focus; the old `src/lib/pad-focus.ts`, `pad-moves.ts` and `gamepad.ts` are ported on top, so the D-pad or stick moves the same focus ring, A presses, B goes back, and the shoulders switch tabs, as Xbox Game Pass does. The catalogue tests each block with both
- [ ] Each block shown in every state (rest, pressed, focus, disabled, loading, failed) at all four layouts, in Storybook
- [ ] Rule enforced by lint: screens build only from the library; no raw colours, sizes or glass values outside the tokens file
- [ ] Done when: the owner has looked through the catalogue and said yes

**Slice 1: Base**
- [ ] SvelteKit app on the `ruken` Worker, with Hyperdrive, R2, Media and the encoder bound (composition root)
- [ ] prisma/ copied in unchanged; the app connects to Neon
- [ ] Uses task 3's tokens and library; fonts served from the app
- [ ] CI: lint, typecheck, unit tests, Chromium on Linux, Safari engine on Mac; four layouts plus 360 by 640
- [ ] Preview per PR; deploy after green on main
- [ ] PostHog (EU) wired behind the consent yes; Sentry on browser and Worker; Privacy and Cookies pages name both
- [ ] Test kit: state-wait helpers, one wait budget, the shared phone fixture
- [ ] Preview seed: a script puts a few test games, clips and accounts into the preview database on each preview
- [ ] Rollback written down: `wrangler rollback` for code; Neon restore for data (restore window of the plan checked)

**Slice 2: Feed** (watching, signed out)
- [ ] First-open hints ("Swipe up for the next game", "Tap for sound"), as V1; up to 5 upright and 5 wide clips per game, taking turns
- [ ] Feed page state machine and stable item ids; Fresh tab
- [ ] Ranker port: private strategy over `PRIVATE`, public fallback
- [ ] Clip player: MP4 size picker (Auto), muted until one tap, playback state machine
- [ ] Encoder makes MP4s in a few sizes with no start gap
- [ ] One-off job re-encodes every existing clip to MP4; HLS files removed after
- [ ] Shared link opens that clip at the top of the feed
- [ ] Offline: keep loaded clips, "No connection" note with Try again
- [ ] Search

**Slice 3: Accounts and play**
- [ ] As V1: the text code screen, "What should friends call you?", About you (birthday kept, country and state filled in); change name, phone and password; a deleted maker's games come off Ruken; the game page's media marks each thumbnail as a screenshot or a video (owner, 2026-12-05 07:47 UTC)
- [ ] Sign up and sign in with phone and password (existing accounts work); birth date at sign-up, under-13s refused
- [ ] Cookie consent notice and gating (ported)
- [ ] Play: clip grows into the game in a sandboxed frame from the games Worker; the R tab on the edge opens the Play card (section 3, 23:38 UTC to 00:20 UTC); the tab drags along either edge
- [ ] Game page as a bento grid (section 3, 00:02 and 00:36 UTC): opens from the Play card and from tapping the clip in the feed; achievements tile
- [ ] Loading screens: Ruken opening, and a game getting ready
- [ ] Membership at $0 with its payment flow, as V1's /join (section 3, 00:10 UTC): Join, our own Pay screen, You're a member
- [ ] Play asks a signed-out person to sign in, then goes straight on to the game
- [ ] Password reset by text
- [ ] You page: account part (name, phone, password, computers, sign out)
- [ ] /api/v1 sign-in and me, with CLI contract tests
- [ ] Delete my account with the 14-day wait; daily purge job
- [ ] Parent's yes by texted link for under-18s' learned feed

**Slice 4: Makers**
- [ ] As V1: the new questions (about, genre, tags, languages, players, servers, good to know, 3 to 10 screenshots, up to 5 clips of each shape at 15 to 60 seconds, All Ages, 13+, 16+ or 18+); a new maker's three steps; the page editor one question at a time with social icons and Wada themes; Sent back, Accepted and the acceptance rate; decision day with weekly seats; a live game's rooms and changes held for review; a maker's numbers and the played-this-week switch; test videos; the CLI and `npx ruken mcp` doing everything the browser does; Report this page
- [ ] Submission flow ported (new game, questions, check, agreement, take off, throw away, GitHub connect, and the maker page editor `/make/page` with links and take-down), restyled in glass
- [ ] The "plays offline?" question, plus the file scan flagged to staff; file list with sizes stored
- [ ] Staff review before a game goes live (ported), and Report a game
- [ ] /api/v1 games, GitHub and agreement, with CLI contract tests
- [ ] Maker page: links and game tiles
- [ ] You page: My games for makers
- [ ] Make it yours: the maker's own colours, title font and banner on their game page
- [ ] Playtests, as V1 (section 3, 00:10 UTC): Ask to playtest, the maker's Playtesters page with invite link, Let them play and Stop; playtesters play free until Ruken opens

**Slice 5: Actions, Followed, sends, Your turn**
- [ ] As V1: follow a game; Your games (Continue, recently played, hours, what you own, your wishlist); Your feed (`/me/feed`); Report on reviews, replies and talks
- [ ] Commands with ids: Like, Save, Repost, Share, More or less like this
- [ ] Follow a maker; Followed tab
- [ ] Send a game to a friend; Your turn tab, with Remove confirmed by the server
- [ ] Sideways swipe between tabs; equal-size top bar items
- [ ] You page: saved, liked and sent games
- [ ] Wishlist, as V1: a game not out yet shows Wishlist in place of Play on the feed and its game page; its release date shows on the game page only
- [ ] Reviews: write one, the glance in the Play card, the full list with star bars, sorting and Helpful votes on the game page (what a review holds and who may write one is still the owner's to pick)

**Slice 6: ruken.io switch** (was Launch; the public launch is slice 12)
- [ ] As V1: the About page for players and makers, and How the feed works
- [ ] About, Terms, Privacy, Cookies and Help ported in glass
- [ ] Every journey passes on all four layouts, Chromium and Safari, with no flakes
- [ ] ruken.io switches to the new app; the CLI works again
- [ ] RukenApp archived (its open PRs #508 and #512 to #517 are left unmerged; archiving freezes them)

**Slice 7: People** (V1 apps spec, Player pages and Friends)
- [ ] A player's own page like a maker's (photo, banner, links, sections they arrange); under-18 pages friends only
- [ ] What friends are playing, played and earned, each switchable
- [ ] Block, mute and restrict, and the People list; Report on every person and page
- [ ] Settings: People, Video quality (V1 video quality spec)

**Slice 8: Staff** (V1 main design 5.5, roadmap slice 4, AI review)
- [ ] Admin portal: staff sign-in with an authenticator app, staff roles, at least two superadmins, every staff action recorded
- [ ] Review queue on screens; AI plays each game and says yes or no; staff see appeals
- [ ] Reports queue; take down a game or page, suspend an account, remove a review, each with a reason sent to the maker
- [ ] Photos, banners and links checked automatically before anyone sees them

**Slice 9: Store** (V1 makers' sales; owner, 2026-12-05 07:47 UTC: "we have dlc and subscriptions")
- [ ] The store on the game page: DLC, and subscriptions (in V1, a season pass bought once, never renewing)
- [ ] The buy card from the game page, from Extras while playing, or opened by the game; back in the game with it unlocked
- [ ] Making an extra on one short form; staff check it, playing to see it unlocks
- [ ] Ruken hooks: achievements, stats, anonymous player analytics for makers, and the buy card request, from one script
- [ ] Cancel and join again; no refunds for extras or season passes, only for Ruken membership (owner, 2026-12-05 08:55 UTC)

**Slice 10: Maker money** (V1 roadmap slice 5, money model)
- [ ] Splits: who shares a game's money and in what shares
- [ ] The ledger, the members' pool by play time, monthly statements
- [ ] Connect your bank, what you're owed, payouts through Stripe Connect ($25 minimum), the staff money screens with a second person
- [ ] The public split page and questions about a line

**Slice 11: Texts, help and apps** (V1 texts not email, help chat, apps spec)
- [ ] Every notice by text with one link at most, STOP honoured; notices a person turns on (new DLC, playtest invite, membership renews)
- [ ] The help chat by text and on Help: Claude Haiku answers, a person takes over
- [ ] Phone apps (Capacitor) and computer apps (Tauri) from the same screens; App Store, Google Play and Ruken's own download; buying through each store, 10% higher where a store takes a cut; restore purchases; push; links that open in the app; feature switches

**Slice 12: Public launch** (V1: launch waits for the phone carriers and the app stores)
- [ ] Wishlisters told the game is out; playtests end; every V1 feature above live and checked

**After public launch (in order, not yet designed):** sign in with Google (and Apple with it), the Mac App Store, Microsoft Store and Linux stores, leaderboards, A/B tests (all V1); offline play; a real membership price, free-play codes and bringing a member (V2 keeps membership at $0, 00:10 UTC). **Not yet placed (V1, the owner's):** six languages; a person checking the AI wherever Ruken uses it.

## Lessons carried from the first build
- Safari phone stall (Linux WebKit, 2026-12-04): a streamed clip's first seek into its first piece never finished, or the first piece was never taken in. Chromium never showed it. Answer here: MP4 with no start gap, and Safari tests on Mac.
- Tests acted before the screen was ready: scrolling, fonts, a clip with no frame yet or still seeking. Answer: state attributes and state waits (sections 8 and 11).
- An optimistic tap saved after the screen had moved on (the Your turn Remove race, a real bug). Answer: commands confirmed by the server (section 11).
- Moving pieces with nothing re-checking them (the About corner button). Answer: motion reports when it stops.
- Mismatched wait budgets (5 s helpers against 15 s page waits). Answer: one budget.
- Phone test setup didn't open the app the way the tests do. Answer: one shared phone fixture.
- Likely but unproven: feed clips replaced mid-scroll from the unstable list key `<round>~<slug>`. Answer: stable item ids.
- Process overhead (review rounds, PR caps) cost visible progress. Answer: the starter prompt's rules, nothing extra.
