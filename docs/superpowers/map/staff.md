# The staff portal

Part of the [component and architecture map](README.md). Mockup: `staff.html` (333 states in the gallery, with Ruken's own money). Approved by the owner 2026-12-12 06:41 UTC ("Gold"). Its hashes are listed in the comment at the top of the mockup's `<main>`. Slices: `staff` (roadmap slice 8), `moderation` (from slice 2 onward), `money` for Ruken's own money rooms (slice 10). Proposed address: `/staff`, with one path per room (`/staff/<room>`).

A real company's back office for a very small team, which may be one person. The rule on every screen: **the AI reads, sorts, drafts and warns, says how sure it is, and is in the record; a person decides anything about money, a ban for good, or the law. The AI may hold, never release.**

## Components

Shared with the members' app: Card (for every question), Dim, Toast (with Undo), Button, IconButton, Tabs, Chips, Switch, ChoiceList, TextField, TextArea, SearchField, CodeField, PasswordField, Face, PersonRow, Skeleton, Spinner, FailedState, EmptyState, ShowMore, ClipPlayer, MediaViewer, ChatThread, MessageBox, LanguageButton, GamepadHelpCard, GamepadKeyboard, HintRow, FocusRing. The staff portal uses the same tokens and the same card.

Only here:

| Component | What it is | Drawn as |
|---|---|---|
| **StaffShell** | the room list on the left from 1000px wide; on a phone or tablet a Rooms button slides it in. Back returns to the page you came from | `.kside`, `.kmenu` |
| **RoomList** | Desk, Look up, Owner, To check, Help, Games, Money, Safety, Law, Tell people, Numbers, Set up, Staff, Record; a room shows only to a job that may use it | `.kside` |
| **MeCard** | "You": your job, sign out | `.meq` |
| **Desk** | the greeting, "This morning" (what needs you, by room), your first week, and "While it's just you" for a solo founder | `#desk` |
| **AskAI** | a box on the Desk and on Numbers: ask Ruken AI a question about Ruken; it answers with where it looked, says when it can't, and rests when it is close to its limit | `.askai`, `.asking`, `.asknone`, `.asknorole`, `.aioff` |
| **AIFinding** | "What our AI found": what it saw, how sure it is, what it would do | blocks titled "What our AI found", "Ruken AI" |
| **Queue** | a list of things to decide, with Yours, Everything, and a count; rows can be picked many at once | `#toreview`, `#reports`, `#holdp`, `#fanclips`, `#ticks`, `#helpq`, `#odd` |
| **CaseScreen** | one thing to decide: the facts, the AI's finding, the person's side, then "Your call" with two or three buttons | `#review1`, `#report1`, `#tick1`, `#odd1`, `#age1` |
| **SideBySide** | two pages or games next to each other, for a copy or an impersonator | "Side by side" |
| **AccountPage** | one person or one studio, drawn once and used by every "Open their account": about, membership, people, games, money, what happened, personal details, staff notes, stop or hold | `#acct` (`.coview`) |
| **WhyGate** | personal details stay hidden until the staff member says why they need them; the why goes in the record | `.whyq`, `.whypick`, `.seen` |
| **StaffNote** | a note on an account, a game or a payment, seen only by staff | `.noteq`, `.noted` |
| **GamePage** (staff) | a game: versions, what changed a lot, reports, store, where it is, why it's down, who looks after it | `#game1` |
| **PaymentPage** | one payment: who and what, dispute, notes | `#pay1` |
| **SecondYes** | an ask that waits for a second person: "<name> asks: ...?" with Yes and No, and who can't answer it (never the asker) | `.asked`, `.yes2`, `.no2`, `.confirmask` |
| **ReasonCard** | a question card that needs a reason picked or typed before its button works | `.backp`, `.offq`, `.outq`, `.holdq` |
| **PaydayPage** | this payday: look at these first, how they asked to be paid, two people every time, stopped, the ones that didn't go through, all of them | `#payrun` |
| **MoneyPage** (Ruken's) | money in, what Ruken keeps and why, where the money went, by month or year | `#rmoney` |
| **MonthClose** | close a month: checked by Ruken AI, then two people | `#mclose` |
| **CashOut** | cash out Ruken's share: how much, as cash or USDC, asked of a second person | `#rcash` |
| **SwitchBoard** | the big off switches: fan clip uploads, new sign-ups, buying, payouts, new games, live streams, the AI helper, the AI game check; and one game or one store | `#switches` |
| **CountryList** | where Ruken is open, with each country's languages, texts and money | `#countries`, `.onectry` |
| **RuleBook** | strikes, what always needs a person, and the words we send (reasons for games, fan clips, reports; Help's saved answers) | `#rulesr` |
| **AIPage** | what the AI may do alone (quick calls), what it drafts, what it never does; its limit; this week's spot checks | `#ourai` |
| **UpNow** | is everything working: each outside service, and what is off because of it | `#upnow` |
| **OwnerPage** | only the owner: your week, who does what, where Ruken's money goes, hand a room to someone | `#owner` |
| **StaffList** and **StaffPerson** | the team; one person's job, what they can do, sign-ins, worth a look, stop access | `#people`, `#person1` |
| **AccessCheck** | a regular look at who can do what, ticked off one by one | `#access` |
| **Onboarding** and **Practice** | a new person's first week: steps, practice calls judged against the team's real calls, then "Let Rae work alone?" | `#onboard`, `#practice`, `#myweek` |
| **HowWeDoIt** | the staff handbook by room, with suggested changes the owner accepts or not | `#howto` |
| **Record** | everything anyone did, the AI too: by money, by AI, by look-ups, sign-ins; save as a file; and the members' numbers to publish | `#record` |
| **NoticeMaker** | Tell people: a notice to everyone, to makers, or to one game's players, with a warning on risky words | `#tell` |
| **LawDesk** | asks for a copy of someone's data, asks to delete, copyright notices, police asks, things being kept safe | `#law` |

## Who is looking

One account has one job. The same screens are drawn for each (add the class to any screen).

| Job | In the mockup | Rooms and powers |
|---|---|---|
| Owner | Ava (no class) | every room; the only one for Owner; any second yes |
| Lead | Sam (`.vsam`) | every room but Owner; can press the switches; second yes |
| Checker | Theo (`.vtheo`) | To check, Games, Safety, Look up; no money |
| Checker, first week | Rae (`.vrae`) | the same, but every call is looked over by someone else until "work alone" |
| Money | Noor (`.vnoor`) | Money, Look up; starts payday and cash-outs |
| Help | Kai (`.vkai`) | Help, Look up; asks Money for a refund |
| Read only | Lena, the accountant | sees Money and the Record; presses nothing |

A solo founder holds every job (`.solo`): a second yes then becomes a wait and a second look by the same person, and the Desk says what that means ("While it's just you").

## State machines

### Staff sign-in

```mermaid
stateDiagram-v2
  [*] --> password
  password --> code: the code app's six numbers
  code --> desk
  code --> code: wrong code (.codebad)
  code --> locked: too many tries (.locked)
  code --> lost: Lost your phone? (.lostp, .lostsent: a Lead or the owner resets it)
  password --> setUp: first time, set up your code app (.setup)
  password --> out: "You're not on staff any more" (.out)
```

### A thing to check (a game, a change, a fan clip, a tick, a hidden picture)

```mermaid
stateDiagram-v2
  [*] --> aiLooks: sent from Studio
  aiLooks --> passedByAI: a quick call the AI may make alone
  aiLooks --> queue: "AI wasn't sure", for grown-ups, a first clip, or an ask to look again
  queue --> taken: a checker takes it (.took, .mine)
  taken --> letIn: Let it in (.letin)
  taken --> sentBack: Send it back, with a reason from the rule book (.backp, .sentbk)
  taken --> notIn: Say no
  letIn --> lookedOver: a first-week checker's call is looked over (.rae, "Look over Rae's call")
  sentBack --> lookedOver
  lookedOver --> [*]
  letIn --> [*]
  sentBack --> [*]
```

An ask to look again always goes to a person who did not make the first call. A grown-ups version always needs a person.

### A report

Queue, then one case: what they said, the AI played or watched it again (or hasn't), then Take it down, Leave it up (with why), Give a strike, Skip, or ask the reporter for more. Many reports can be handled at once (`.actmany`). Strikes lead to a suspension; a ban for good is a person's call with a second yes, and banned phones and faces are kept (`#banned`). A suspension can be lifted (`.liftq`).

### Second yes (money, a ban for good, the big switches, a notice to everyone)

```mermaid
stateDiagram-v2
  [*] --> drafted
  drafted --> asked: the first person asks, with why
  asked --> approved: a second person with the right job says yes
  asked --> refused: says no, with why
  asked --> takenBack: the asker takes it back
  approved --> running: sending (.sending)
  running --> done
  running --> partFailed: some didn't go through (.pfail)
  running --> stopped: Stop, after its question (.stopq)
  done --> [*]
```

Used by: payday (`#payrun`: "Pay $18,931.14 to 471 people?"), letting a held payout go (`#heldpay`), giving money back on a dispute, closing a month, cashing out Ruken's share, closing many accounts for good, turning buying or payouts back on, a notice to everyone, letting a staff member start and say yes to money, publishing the members' numbers.

### A payout that looks wrong

The AI may hold it (`.held`) and say what it saw (fake play, many accounts on one phone, many refund asks on one card). A person clears it ("Why is it real play?") or confirms it was fake; letting the money go needs the second yes. The maker is told and can ask for another look.

### A help chat

```mermaid
stateDiagram-v2
  [*] --> aiAnswers: the member asks Ruken
  aiAnswers --> closed: answered
  aiAnswers --> queue: the AI passes it on, or the member asks for a person, or two days pass
  queue --> taken: Help takes it (.took)
  taken --> drafted: the AI drafts an answer from the rule and the chat so far
  drafted --> sent: Help changes it or not, then sends (.edited, .sentc)
  taken --> refundAsk: asks Money to refund (.refund)
  taken --> handed: handed to another room (.handed)
  sent --> closed
  taken --> closed: Close without an answer, after its question
```

### A big switch

On, then "Turn <thing> off?" with a why (ReasonCard), busy, off (and every screen in the members' app that depends on it says so), then turning it back on: asked, second yes, on. Only the owner or a Lead can press one (`.locked` for others). A broken outside service can turn one off by itself and says so on Up now (`.broken`).

### A staff member

Added (invite sent, `.unsent` if the text failed), first week, working alone, job changed, paused, lost their phone (reset), taken off staff with a why (`.gone`). Leaving hands each of their rooms to someone ("Who takes Law?").

### The law desk

Each ask is its own small case: a copy of someone's data (the AI gathers it, a person looks, then it is sent), delete an account, a copyright notice (take down or keep, the other side told), a police ask (answered by the owner only), keep someone's things safe for a while and stop keeping them, and a child safety report (always a person, reported where the law says).

## Page flow

- In: only the staff sign-in. Nothing in the members' app links here.
- Inside: every name, game and payment anywhere opens its one page (AccountPage, GamePage, PaymentPage); Back returns to where you were. Look up finds people, studios, games, clips and payments by name, phone or a typed question ("96 failed buys on Tuesday").
- Out: "See it on Ruken" opens the members' app in a new tab; "How we decide, for members" shows the public page on `site.html#decide`.

## What it needs from the server

`staff`: sign-in with a code app, jobs and what each may do (checked on the server for every read and every press, never only hidden on the screen), the Desk's counts, staff people, access checks, onboarding and practice. `record`: an append-only line for every press, look-up, AI call and sign-in, with who and why; export. `moderation`: queues, take, decide, look over, strikes, suspensions, bans, held pictures. `checks`: the other end of Studio's "Send for a check". `help`: chats, AI drafts, saved answers, hand-offs. `lookup`: search and the three one-pages, with the WhyGate on personal details. `ruken-money`: money in and out, payday with its asks, held payouts, disputes and refunds, who can be paid, month close, cash-out, tax forms. `safety`: the AI's odd-play findings, age checks. `law`: the asks and what is kept safe. `tell`: notices and the texts Ruken sends. `numbers`: charts and Ask AI. `setup`: switches, countries, rules, the AI's limits and spot checks, up now. `approvals`: the one Second yes machine, used by every room above.

## Not drawn or not settled

- The staff portal's pages draw a person's address as `ruken.io/fastfrog` with no @. The owner picked the @ shape (card, 2026-12-12 06:59 UTC), so these are to be redrawn as `ruken.io/@fastfrog`.
- Which sign-in the staff host uses (the members' account with a staff job, or a separate staff account) is not said in the mockup. The drawn flow (password, then a code app, never a text) fits either; the builder should pick a separate staff session with a short life, and say so in the slice's spec.
- The AI's "how sure" is drawn as words (sure, not sure). The numbers behind the words belong to the slice's spec.
