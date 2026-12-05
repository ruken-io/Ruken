# Every V1 feature, back in the plan

Written 2026-12-05 07:51 UTC. A notes file beside the spec: it lists everything Ruken V1 promised, says where each piece now sits in the roadmap (spec section 12 and `docs/superpowers/queue.md`), and says which pieces already have a mockup and which still need one.

## Why

- 2026-12-05 07:47 UTC, owner: "Let's bring back our v1 plan to build everything we said we would, our issue was we didn't mockup beforehand." And: "Let's split the artifact up by topic - it's getting too large; each should be it's own mockup."
- 2026-12-05 07:47 UTC, owner: the game page "should make it clear what's a screenshot vs video in thumbnail", and "it's also missing the store (we have dlc and subscriptions)".
- So every feature V1 approved comes back into V2's roadmap, and **no feature is built before its screens are mocked up and the owner has looked at them.** Each topic below is one mockup page of its own (the owner's split).

## Where V1's plan was read

- `ruken-io/RukenAppV1` at `main` (archived): `docs/superpowers/archive/2026-12-04/roadmap.md` (V1's last roadmap, approved 2026-11-15 and given its go on 2026-11-20), the archived `this-repo` skill (product rules), and the product specs in `docs/superpowers/specs/`: the main design (2026-11-13), apps and player features, beta builds, makers' sales, wishlist (2026-11-14), texts not email, help chat (2026-11-15), game facts, game page and play shell (2026-11-17), decision day, online servers and player place (2026-11-20), everything editable, feed and maker's page, purge takes games off (2026-11-21), cookie consent, landing page, learned feed, private feed ranking, Ruken from your computer (2026-11-22), report a game, two more report reasons (2026-11-24), games sent to you, maker credit and follow (2026-11-27), name and friend address, playtesting, drop send stops (2026-11-28), video quality (2026-12-04).
- `ruken-io/RukenPrivate`: `strategy/money-model.md`, `strategy/2026-11-15-ai-game-review-design.md`, `strategy/launch.md`.
- V1's process specs (CI, hooks, pull request limits, the work loop) are not product and are not listed; V2's kit replaces them.

## How to read the tables

- **Slice** is where the piece is built in V2's roadmap (section 12). Slices 1 to 6 were already there (slice 6 is the ruken.io switch, renamed from Launch); 7 to 12 are new, for the V1 pieces V2 had left out, and end at the public launch.
- **Mockup**: **Drawn** names the mockup (in `docs/mockups/player/` on the mockups branch, pull request 5) that covers it; **Part** means a mockup shows some of it; **Needs** means nothing is drawn yet.
- Where V1 and a newer V2 owner decision differ, the V2 decision stands and the line says so (an owner's decision is not reopened).

## Mockup topics

One mockup page each. The mockups thread owns them.

| # | Topic | Status |
|---|---|---|
| 1 | Feed | Drawn (`feed-a-reels.html`), plus V1 pieces below still to draw |
| 2 | Play | Drawn (`play.html`, `loading.html`) |
| 3 | Game page | Drawn (`game.html`, thumbnail marks and store included) |
| 4 | Sign-in and accounts | Part (`sheets.html` sign-in, sign-up, consent, offline) |
| 5 | You, library and settings | Part (`you.html`) |
| 6 | Maker page and its editor | Part (`maker.html`) |
| 7 | Maker studio (submission, live game, numbers, playtesters) | Part (`playtesters.html`) |
| 8 | Social (follow, friends, sends, block, report) | Part (share and report panels) |
| 9 | Store: membership, DLC and subscriptions | Part (`join.html`; the game page store in `game.html#store`); cancel, join again and the membership refund still to draw |
| 10 | Maker money (sales, splits, statements, payouts) | Needs |
| 11 | Staff (review, reports, admin) | Needs |
| 12 | Texts, help and Ruken's own pages | Needs |
| 13 | Apps (phone and computer) | Needs |

## The features

### 1. Feed

| Feature (V1 source) | Slice | Mockup |
|---|---|---|
| Full-screen clips, one per swipe; upright clip upright, wide clip sideways (main design 5.1) | 2 | Drawn: feed-a-reels |
| Fresh, Followed and Your turn tabs, swiped sideways (games sent to you) | 2, 5 | Drawn: feed-a-reels |
| Like, Save, Repost, Share, More or less like this (learned feed G, taste) | 5 | Drawn: feed-a-reels `#taste`, `#share`, `#ways` |
| Maker credit with a follow plus on each clip (maker credit and follow) | 5 | Drawn: feed-a-reels |
| Search: games and makers (search) | 2 | Part: the Search button; the search screen needs drawing |
| Shared link opens the clip at the top (V2 22:05) | 2 | Drawn (same feed) |
| First-open hints: "Swipe up for the next game", "Tap for sound" (main design 5.7) | 2 | Needs |
| Up to 5 upright and 5 wide clips per game, taking turns in the feed (game facts 2.9) | 2 | Needs (nothing to draw beyond the clip; one note on the page) |
| Wishlist in place of Play on a game not out yet (wishlist) | 5 | Drawn: feed-a-reels `#soon` |
| Playtest badge by the game name (playtesting; V2 07:34) | 4 | Drawn: feed-a-reels `#playtest` |
| No connection note with Try again (V2 section 9) | 2 | Drawn: sheets `#offline` |
| Learned feed over the private ranker (learned feed, private feed ranking) | 2 | No screen |
| Your feed page: what the feed learned, and changing it (learned feed 6.2, `/me/feed`) | 5 | Needs |
| How the feed works page (learned feed 6.6) | 6 | Needs |
| Nearby servers count for online games (online servers) | 2 | No screen |
| Report a game from the taste panel (V2 07:42) | 4 | Drawn: feed-a-reels `#report` `#reported` |

### 2. Play

| Feature | Slice | Mockup |
|---|---|---|
| The clip grows into the game; the R tab and the Play card (V2 23:38 to 01:08) | 3 | Drawn: play `#closed` `#open` `#closedright` `#openright` |
| Reviews glance in the Play card (V2 00:12) | 5 | Drawn: play `#reviews` |
| Loading screens: Ruken opening, a game getting ready (V2 00:34) | 3 | Drawn: loading `#app` `#game` |
| Start over, Report a problem (game page and play shell 4.2) | 3 | Drawn: play |
| Play time measured, play pass (game page and play shell 5) | 3 | No screen |
| Extras button while playing, and a game opening Ruken's buy card (makers' sales 5.2, 5.3) | 9 | Needs |
| Achievement pop-up when a game reports one (apps spec, Ruken hooks) | 9 | Needs |
| Signed-out Play asks to sign in, then goes on to the game (V2 21:55) | 3 | Part: sheets `#signin` |

### 3. Game page

| Feature | Slice | Mockup |
|---|---|---|
| Bento game page with Play, Like, Save, Share, Follow (V2 00:02, 00:36) | 3 | Drawn: game `#ruken` |
| Media carousel: videos and 3 to 10 screenshots (game facts 2.8) | 3 | Drawn: game `#ruken` (a video shows a play mark and its length, a picture a picture mark) |
| About (280 characters), genre, tags, languages, players, servers, good to know (game facts, online servers) | 3 | Drawn: game |
| Age rating: All Ages, 13+, 16+, 18+ (apps spec) | 3 | Part: check the chip shows the four ratings |
| Release date for a game not out yet, Wishlist (wishlist; V2 00:33) | 5 | Drawn: game `#soon` `#asked` |
| More from this maker (game page 3.2) | 3 | Drawn: game |
| Reviews: write, all reviews with bars, sorting, Helpful (apps spec; V2 00:12) | 5 | Drawn: game `#write` `#reviews` |
| Talks and a talk's thread (V2 07:16, 07:38) | 5 | Drawn: game `#talks` `#thread` |
| Achievements: what you can earn, which you have, how many players have each (apps spec; V2 00:36) | 9 | Drawn: game `#achievements` |
| Leaderboards from a game's stats (apps spec, Ruken hooks) | after public launch (V1 roadmap) | Needs |
| **Store on the game page: DLC and subscriptions, each with its price and Buy** (makers' sales 5.1; owner 07:47) | 9 | Drawn: game `#store`, `#store.buy`, `#custom.bought` |
| Playtest: Ask to playtest, Take back my ask, Play with the Playtest tag (playtesting) | 4 | Drawn: game `#tester` |
| Make it yours: the maker's colours, title font and banner (V2 00:02) | 4 | Drawn: game `#custom` `#edit` |
| Report this game (report a game, two more reasons) | 4 | Drawn: game (Good to know, `#thread.report`) |

### 4. Sign-in and accounts

| Feature | Slice | Mockup |
|---|---|---|
| Sign up with phone, password and birth date; under-13s refused (texts not email; V2 22:17) | 3 | Drawn: sheets `#signup` |
| Sign in; forgot password by text (texts not email) | 3 | Drawn: sheets `#signin`; the reset screens need drawing |
| The text code screen (texts not email) | 3 | Needs |
| "What should friends call you?" after the code (name and friend address) | 3 | Needs |
| About you: birthday kept, country and state filled in (online servers and player place) | 3 | Needs |
| Cookie consent notice and the Cookies page (cookie consent) | 3 | Drawn: sheets `#consent` |
| A parent's yes by texted link for under-18s (learned feed I) | 3 | Needs |
| Delete my account, 14-day wait (V2 22:17) | 3 | Part: the You page link; the confirm screen needs drawing |
| Change name, phone and password (everything editable D) | 3 | Part: you |

### 5. You, library and settings

| Feature | Slice | Mockup |
|---|---|---|
| You page: saved, liked, reposted and sent games; account; My games (V2 22:04) | 3, 5 | Drawn: you `#one` `#split` |
| Your games (library): Continue, recently played, hours in each game, DLC and passes you own, your wishlist (apps spec) | 5 | Needs |
| A player's own page, like a maker's: photo, banner, links, sections they arrange; under-18 pages friends only (apps spec) | 7 | Needs |
| Settings: notifications (each off until turned on), People (blocked, muted, restricted), Video quality (apps spec; video quality) | 7 | Needs |
| Your computers (the CLI's keys) (Ruken from your computer 4.2) | 3 | Part: you |
| Membership on the You page: what you have, cancel, join again (main design 5.6) | 9 | Needs |

### 6. Maker page and its editor

| Feature | Slice | Mockup |
|---|---|---|
| Maker page: name, photo, line, links, game tiles (V2 22:02) | 4 | Drawn: maker `#grid` `#rows` |
| Social icons from simple-icons; themes from Wada's book (feed and maker's page 5.4, unit K) | 4 | Part: check icons and a theme picker |
| The page editor, one question at a time, like submission (feed and maker's page 5.5) | 4 | Needs |
| A new maker's three steps: address, page, first game (main design 5.7) | 4 | Needs |
| Report this page (main design 5.5) | 4 | Drawn: maker `#grid.report` |

### 7. Maker studio

| Feature | Slice | Mockup |
|---|---|---|
| Submission flow ported: new game, questions, check and send, agreement, take off, put back, throw away, GitHub connect (V2 21:56; maker screens redesign) | 4 | Needs (ported screens, restyled; draw them in the new look before building) |
| The new questions: about, genre, tags, languages, players, servers, good to know, screenshots, up to 5 clips of each shape 15 to 60 seconds, age rating, plays offline (game facts, online servers, apps spec; V2 22:24) | 4 | Needs |
| Sent back with reasons; the Accepted screen; the acceptance rate label (decision day 5) | 4 | Needs |
| A live game's home, a list of rooms; changing a live game, held for review (maker screens redesign 10.3; everything editable A) | 4 | Needs |
| A maker's numbers: wishlists, plays, play time; "Show how many people played it" switch (wishlist; game page and play shell) | 4 | Needs |
| Test videos before they go out (learned feed E) | 4 | Needs |
| Playtesters page: switch, invite link, Asking, Playing, Stop (playtesting) | 4 | Drawn: playtesters `#list` `#empty` `#invite` `#stop` |
| Achievements and stats a game reports; anonymous player analytics (apps spec, Ruken hooks) | 9 | Needs |
| Everything from the terminal or an AI agent: `npx ruken`, `npx ruken mcp`, full parity (Ruken from your computer) | 4 | No screen beyond the sign-in Yes; needs drawing |
| Beta builds | replaced | V1 owner, 2026-11-28 07:10 UTC: "Or playtesting instead of beta"; playtests are the beta |

### 8. Social

| Feature | Slice | Mockup |
|---|---|---|
| Follow a maker (maker credit and follow) and follow a game (apps spec) | 5 | Part: maker Follow; following a game needs drawing |
| Friends are two people who follow each other (games sent to you D2) | 5 | No screen of its own |
| Send a game to friends from Share; Your turn (games sent to you) | 5 | Part: share panel; the friend picker needs drawing |
| What friends are playing, played and earned, each switchable (apps spec, Friends) | 7 | Needs |
| Block, mute, restrict, and the People list (apps spec, Friends) | 7 | Needs |
| Report on every page, review, reply, talk and person (apps spec; V2 07:42) | 4, 5, 7 | Part: drawn on game (`#thread.report` `.reported`), feed and maker page; people still to draw |

### 9. Store: membership, DLC and subscriptions

| Feature | Slice | Mockup |
|---|---|---|
| Membership: Join, our own Pay screen, You're a member; priced $0 (V2 00:10; V1 /join) | 3 | Drawn: join `#join` `#pay` `#done` |
| Cancel and join again (V1 slice 1) | 9 | Needs |
| DLC: a one-off extra a member buys (makers' sales) | 9 | Drawn: game `#store` |
| Subscriptions: in V1 the owner's word meant a season pass, "like battle passes", bought once for a season and never renewing (makers' sales, "31. B"). The mockup shows a monthly club ($1.99 a month); the mockups thread is asking the owner which | 9 | Drawn: game `#store` (redrawn if the owner picks the season pass) |
| The buy card: from the game page, the Extras button while playing, or opened by the game; back in the game with it unlocked (makers' sales 5.2) | 9 | Needs |
| Refunds: dropped for extras and season passes; only Ruken membership is refunded (owner, 2026-12-05 08:55 UTC; V1 makers' sales 5.8 refunded extras bought in the 14 days before a game came off) | 9 | Part (store and buy card say extras can't be refunded; the membership refund still to draw) |
| Restore purchases, and what you own showing on every device (apps spec) | 11 | Needs |
| A real membership price, free-play day codes, bringing a member (main design 6) | after public launch (V2 00:10: membership stays $0) | Needs, when it comes |

### 10. Maker money

| Feature | Slice | Mockup |
|---|---|---|
| Making an extra on one short form; staff check it, playing to see it unlocks (makers' sales 5.5) | 9 | Needs |
| Splits: who shares a game's money and in what shares (makers' sales 5.6) | 10 | Needs |
| The ledger, the members' pool by play time, monthly statements (V1 slice 5, done in V1's code) | 10 | Needs (the statement) |
| Connect your bank, what you're owed, payouts through Stripe Connect, $25 minimum (V1 slice 5 E to K) | 10 | Needs |
| The public split page and questions about a line (V1 slice 5) | 10 | Needs |

### 11. Staff

| Feature | Slice | Mockup |
|---|---|---|
| Staff review before a game goes live; decision day, Friday noon New York, with weekly seats (V2 22:16; decision day) | 4 | Needs (V1 used a command; the admin screens below replace it) |
| The admin portal: staff sign-in with an authenticator app, staff roles, at least two superadmins (main design 5.5; V1 slice 4) | 8 | Needs |
| AI review: an AI plays each game and says yes or no; staff see only appeals (RukenPrivate AI review) | 8 | Needs (the appeal screens) |
| Reports queue; take down a game or page; suspend an account; remove a review, each with a reason (main design 5.5; apps spec) | 8 | Needs |
| Photos and banners checked for nudity and violence; links checked against an unsafe-sites list (apps spec) | 8 | Needs (the held states) |
| Every staff action recorded; money actions need a second person (main design 5.5) | 8 | Needs |
| A deleted maker's games come off Ruken (purge takes games off) | 3 | No screen |

### 12. Texts, help and Ruken's own pages

| Feature | Slice | Mockup |
|---|---|---|
| Every notice by text, one link at most, STOP honoured (texts not email) | 11 | Needs (the texts themselves) |
| Notices a person turns on: new DLC, playtest invite, membership renews (apps spec) | 11 | Needs |
| Wishlisters told when the game comes out (wishlist) | 12 | Needs |
| The help chat by text and on Help: Claude Haiku answers, a person takes over (help chat) | 11 | Needs |
| About page for players and makers (landing page) | 6 | Needs |
| Terms, Privacy, Cookies, Help ported (V2 22:04) | 6 | Needs (restyle) |

### 13. Apps

| Feature | Slice | Mockup |
|---|---|---|
| Phone apps (Capacitor) and computer apps (Tauri) from the same screens (apps spec) | 11 | Needs |
| App Store, Google Play and Ruken's own download first; Mac App Store, Microsoft Store and Linux stores after public launch (V1 roadmap) | 11, after | Needs (store pages) |
| Buying in the apps through each store, 10% higher where a store takes a cut (apps spec) | 11 | Needs |
| Push notifications, links that open in the app, the offline screen (apps spec) | 11 | Needs |
| A test copy beside the live one (V2's preview per pull request), and feature switches (apps spec) | 1, 11 | No screen |
| A/B tests (apps spec) | after public launch | No screen |

### After public launch, and not yet placed

- After public launch (V1 roadmap): sign in with Google (and Apple with it), the Mac App Store, Microsoft Store and Linux stores, leaderboards, A/B tests. V2 also keeps here: offline play, a real membership price, free-play codes and bringing a member.
- Not yet placed, waiting on the owner (V1 roadmap): six languages (English, Spanish, Korean, Japanese, Chinese, Portuguese); "Jev" (the person who checks the AI) wherever Ruken uses AI.

## What this needs from the owner later, not now

Each is asked on a card when its slice comes up, not before (keep to the request):
- Slice 9: whether extras take real money before public launch (membership stays $0 on the owner's 00:10 word).
- Slices 10 and 11: new spend V1 listed (Stripe live and Connect, Apple $99 a year, Google $25, an image-check service, an unsafe-sites key, Claude API for the help chat and AI review). Spend stays $0 until each is asked.
- Slice 12: the phone carriers' approval for texts and each store's review set the public launch date, as in V1.

## A new fact, said once

V1's reviews were a thumbs up or down with up to 500 words, from members who played at least 15 minutes, shown as "Mostly liked (84% of 212)" (apps spec, Reviews). V2's mockups use stars and bars, which the owner picked on the 00:12 UTC card, so stars stand; V1's 15-minute rule may answer V2's open "who may write one".
