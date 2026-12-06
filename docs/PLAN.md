# Salary Day Autopilot: Full App Plan (Planning to Launch)

Nov 15, 2026 · @Evrtya
(Repo copy. App working name is now Spendura. Decisions log in docs/PROJECT_STATE.md wins over this file if they differ.)

## 1. Summary

**What we are building:** a mobile app (Android first, then iOS) that tells a salaried person in India what is safe to spend until the next salary, and explains every decision in plain words. The hackathon web app already has the hard part: a tested money engine. We keep that engine and rebuild everything around it properly.

**Key decisions:**

- **Mobile:** React Native with Expo. One codebase gives Android and iOS, and EAS builds iOS in the cloud so no Mac is needed to build.
- **Backend:** a separate TypeScript API (Hono or Fastify) with Prisma and PostgreSQL. Next.js stays only for the landing page and privacy policy.
- **Shared money engine:** move `src/lib/engine` into a shared package so the app and the API run the exact same code. The app can show the plan even offline.
- **AI rule:** AI never calculates money. The engine calculates, AI only reads input (text, screenshots) and explains results.
- **Launch order:** Android first, iOS after real users are happy.
- **Cost target:** about ₹2,500 one-time to launch on Android, then ₹0 to ₹1,000 a month until real users arrive (estimates, see section 14).

**Pushback:** ship a small, solid v1 first, then add features in versions.

**Decisions log**

- 15 Nov 2026: Auth = **Clerk**. Free Hobby plan covers 50,000 monthly retained users per app; MFA needs Pro (confirm on clerk.com/pricing at signup).
- 15 Nov 2026: Database = **Neon PostgreSQL**, existing project on AWS Singapore. API host should run in a Singapore region too.
- 15 Nov 2026: MedaVida written permission not needed (Shahid's call). Private repo; re-read contract Sections 3 and 13 before public launch.
- 15 Nov 2026: Work order: Survey → Design → Shahid approves → Development.
- 15 Nov 2026: Working name = **Spendura**. Store, domain and trademark checks pending.
- 15 Nov 2026: Business model = free at launch, paid features later. Core safe-to-spend stays free. Entitlement checks from day one.

## 2. Current state (checked from the repo)

| Area | What exists |
| --- | --- |
| Stack | Next.js 15.5 (App Router), React 19, TypeScript, Tailwind 4, Prisma 6.19, PostgreSQL, zod 4 |
| Auth | Email + password (bcryptjs), JWT signed with `jose`, httpOnly cookie, 7 days. Middleware protects all routes |
| Database | User, Profile, Bill, Income, Goal, Event. Money as whole rupees (Int). 4 migrations |
| Money engine | `src/lib/engine`: monthly plan, priority order (rent, EMI, bills, card, yearly, groceries, buffer, goals, spending), cut order when salary is short, late salary, unpaid leave, next salary plan, invariant check |
| Tests | 57 Vitest tests, all on the engine |
| Screens | Login, Sign up, Home (safe to spend today, decisions, log entry, recent entries, next salary card), Settings (profile, bills, incomes, goals, balance) |
| API routes | `/api/me`, `/api/plan`, `/api/plan/next`, `/api/bills`, `/api/incomes`, `/api/goals`, `/api/events`, `/api/profile` (+ balance, next-salary) |
| Writes from UI | Mostly Server Actions (`src/app/actions`) |
| Deploy | README describes Vercel |

**Worth keeping:** engine design (priority order, cut order, plain-English decision sentences, invariant check), user isolation (every query scoped by `user.id`), zod on every input, tests.

## 3. What needs fixing before reuse

| # | Issue | Fix |
| --- | --- | --- |
| 1 | Cookie auth | Bearer tokens, stored in `expo-secure-store` (Clerk) |
| 2 | Writes are Server Actions | Every write becomes a REST route |
| 3 | Sign-up inserts fake sample data and ₹26,000 balance | Onboarding flow (salary, payday, balance, bills) |
| 4 | Holidays hardcoded (incl. Pongal "for Chennai") | Holiday list per state or employer, editable |
| 5 | Buffer ₹2,000 and floor ₹3,000 fixed | User settings with smart defaults |
| 6 | No password reset, verification, account deletion (INFERRED) | Auth provider + delete account screen |
| 7 | No rate limiting | Rate limit auth and AI routes |
| 8 | No CI | GitHub Actions: typecheck, lint, test on every PR |
| 9 | Tests only on engine | API tests for user isolation and validation |
| 10 | Engine inside Next.js app | Move to `packages/engine` |
| 11 | One credit card concept (INFERRED) | Multiple accounts and cards in v1.1 |

Must-fix for v1: 1, 2, 3, 6.

## 4. MedaVida

Decided: written permission not needed. Keep repo private. Re-read Sections 3 and 13 before public launch.

## 5. Names

Working name Spendura. Before locking: Play Store and App Store search, domain, trademark at ipindia.gov.in, then lock domain, handles and app ID (Android package name cannot change after launch).

- Decided (Shahid, 30 Nov: "spendura hata dete ... name to be decided h baadme dekhenge kyuki domain wagera ka bhi issue ho skta h"): no app name in public posts (LinkedIn etc.) until the name checks above are done and the name is locked.

## 6. Scope

**v1 (store launch)**

- Sign up / log in (email + Google; Apple when iOS ships), forgot password, delete account
- Onboarding: salary, payday, current balance, rent, EMIs (also ones already running), ready-made bill chips, side income question, emergency money, and an optional goal step with Skip (the side-income save % suggests a goal; Shahid approved 28 Nov with task 012). Every detail the user does not know can be skipped and filled in later (see 26 Nov decisions)
- Home: "Safe to spend today", days to salary, buckets, "What I did and why" decisions
- Quick add: expense, card spend, extra income, bill paid, salary received, with undo
- Bills, incomes and goals screens (yearly and one-off incomes are planned in the cycle they fall in)
- Late salary and unpaid leave
- Leftover money (added 26 Nov 2026; drawn in the wireframes in task 012). Today the engine already rolls unspent money forward: safe today = spending left ÷ days left (`plan.ts:607-608`). This feature lets the user choose where leftovers go:
  - Salary day summary (build first): "This cycle you had ₹X left". Save all, save part (5/10/15/20/custom %), or add to next cycle's spending.
  - Next-morning card (build second): "Yesterday you spent ₹X less than planned". Keep it (default, spread over days left) or Move to savings. Shown only above a minimum (e.g. ₹100). Ignoring it = Keep it.
  - Setting: Leftovers: Ask me / Always keep / Always save.
  - Engine: one new event (e.g. `moved_to_savings`) used by both, with tests first and working undo. AI and app never calculate the amount. Build together with goal savings (ask first, auto opt-in).
- Next salary plan
- 25 Nov decisions (wireframes updated in task 006; DB and engine work still to do):
  - Bills: Type picker (Rent / EMI / Bill / Card / Yearly / Living; Yearly moved to How often on 28 Nov, see 26 Nov decisions). The name guess only pre-fills it ("home loan" picks EMI); the user can change it. Saved type (`kind`) always wins, so renaming a bill never changes its priority.
  - Bills: drag to reorder inside a type (uses `Bill.priority`). No order across types: rent, EMI, bill, card, yearly, living stays the safety rule. Bills screen shows "If money is short, we pay in this order".
  - Better name guesses: PG, maintenance, home loan, gold loan, Bajaj, credit card names, school fees. Not "kiraya". Put this guess in shared UI code, not engine `inferKind`, unless a test-backed engine task is made. Engine priority logic stays unchanged.
  - Yearly and one-off incomes in v1, both ways: (B) log a bonus with + Add when it arrives, and (C) save it ahead: Yearly asks the month, One-off asks the date, and the engine plans it in that cycle. "Sure to come?" defaults to No (shown as expected, not counted); Yes counts it. Engine change with a failing test first (`plan.ts:304` skips non-monthly today). Quick add "Extra income" lets the user pick the income from a list, so it is not counted twice (engine matches by note text, `plan.ts:303`).
  - Goal money on salary day: ask first. On Salary received: "Last cycle we kept ₹X for <goal>. Did you save it? [Yes, add ₹X] [No]" plus a tick "Always add goal money automatically". When on, Home shows "Added ₹X to <goal>. [Not saved? Undo]". Settings switch "Add goal money automatically", default Off. ₹X comes from the engine. Undo of Salary received must also remove goal money it added.
  - Delete account: popup "Delete everything? This cannot be undone. [Cancel] [Delete]" (second tap, no typed DELETE).
  - Entry history: this cycle open at the top; older cycles below as closed headings ("Oct cycle, 1 Oct to 31 Oct, 42 entries"), each loads its entries only when tapped.
- 26 Nov decisions (drawn in the wireframes in task 012; DB and engine tasks still to follow):
  - Salaried people only. No gig worker mode.
  - Side income: setup asks "Do you earn anything besides salary?" [No] [Yes, fixed] [Yes, it changes]. New income type "Irregular", counted only when logged. One-tap Quick add chips and a side-income line on Home.
  - Save part of side income to a goal: 5 / 10 / 15 / 20 % or Custom, each showing the rupee amount. Engine change, test first.
  - Bill frequency: Monthly / Every 28 / 56 / 84 days / Yearly. Dates optional ("When does it run out?" + Don't know = keep the money this cycle). App learns the date from the logged Bill paid. Reminders.
  - EMI already running: amount, day, EMIs left (optional). Engine stops after the last EMI.
  - Payday on a weekend or holiday: plan for after (today's engine), learn from the logged salary date and ask once.
  - Buffer shown as "Emergency money". The user chooses the amount in setup (see "Emergency money in setup" below). Shahid's own choice is ₹1,000.
  - Onboarding ready-made bill chips: Mobile recharge, Electricity, Water, WiFi / AirFiber, plus Gas cylinder, DTH, OTT. Tap one, enter amount (and day if known). Electricity and water vary each month (`isVariable` exists in the schema). Mobile recharge chip picks "Every 28 days" by default (common Airtel / Jio plan).
  - 28-day bills, more detail: ask "When does it run out?" (the Airtel / Jio app shows "Valid till"), not "When did you last pay?". Confirm line, e.g. "Next recharge 24 Dec. ₹351 every 28 days." Reminder one day before: "Recharge due tomorrow, ₹351". Once a year two 28-day recharges fall in one salary cycle; the engine keeps money for both (test this case).
  - EMI already running, more detail: ask only amount, day of month, EMIs left (or "Last EMI month", app counts). Confirm line: "Ends 3 Dec 2027. 13 EMIs left." Do not ask "last EMI paid" (app knows past due days; asks "Paid this month?" only when unsure). Start date and total tenure optional, only for a "10 of 23 paid" progress line. Total loan amount not needed.
  - Emergency money in setup: "How much do you want to keep for emergencies?" [₹1,000] [₹2,000] [₹5,000] [Custom], nothing preselected, the user must tap one. Custom takes any amount, including ₹0. Line under it: "Kept safe for surprises, like a doctor visit or a repair." Changeable in Settings. The engine default today is ₹2,000 (`validate.ts:8`); with this screen every user sets their own (Shahid, 26 Nov).
  - Unpaid leave: entry point is the [Unpaid leave?] button on Home, which opens the Unpaid leave sheet with a small calendar to tap the leave dates. No new tab: leave happens a few times a year, tabs are for daily use. When leave is logged, Home shows it next to the days line and that line opens the calendar too. History also lists the leave days. The engine uses the count and already cuts salary × days ÷ 30 (`plan.ts:141`). Shahid asked for it on Home or a tab and left the choice to Claude (26 Nov).
  - Expected salary on Home after leave: next to the days line, only when there is leave, e.g. "4 days to salary (30 Nov). Expected ₹29,000, 1 day unpaid leave." The amount comes from the engine, so the user never works it out (Shahid, 26 Nov).
  - Unpaid leave "Not sure if paid" choice (for sick leave at a startup), confirmed by Shahid 26 Nov. The Unpaid leave sheet marks each day Unpaid or Not sure. The engine plans Not sure days as unpaid, so the user stays safe. Home shows a range: "Expected ₹29,000 to ₹30,000 (1 sick day, not sure if paid)". The salary amount logged on payday settles it; if the full salary came, the extra goes to spending money.
  - Payday check-in, the salary safety net (Shahid, 26 Nov). On payday a notification and a Home card ask: "Payday today. Did your salary come?" [Yes, ₹29,000] [Different amount] [Not yet]. The ₹29,000 is the engine's expected amount after any leave cut. Different amount opens the Salary received form with the amount to edit. Not yet offers [Salary late?]. After Yes or Different amount, the existing Salary received goal prompt follows. Engine: a lower amount is supported today ("₹X less than your usual", `plan.ts:295`); a higher amount than expected (Not sure days that were paid) is not checked yet, so it needs a test first.
  - Salary received with a different amount: the engine already supports it. It counts the logged amount and says "₹X less than your usual" (`plan.ts:295`). Still to design: the Salary received form pre-fills the expected salary and the user edits it.
  - Money given to family (e.g. to Dad): log as a normal spend from + Add with a note.
  - Fill in later: any bill detail the user does not know in setup (date, EMIs left) can be skipped and added later from Bills, or learned when they log the payment (Shahid, 26 Nov).
  - Shahid's salary does not come on weekends. Whether it comes before or after is not known yet (Shahid will check). Default stays "after"; the app learns from the logged salary date.
  - Every kind of extra income can be logged (freelance, Rapido-style daily rides, other sources), "it's India" (Shahid, 26 Nov).
  - Side income, more detail: Home line "Side income this cycle: ₹6,400 (Rapido ₹4,800, Freelance ₹1,600)" and a decision line "Counted ₹800 from Rapido that you received today." Save %: asked once in setup only if "Yes, it changes"; options 5 / 10 / 15 / 20 % and Custom (1 to 100 %), each showing the rupee amount; setup examples use ₹1,000 earned, Settings uses real side income. Goal: the app recommends the goal with the nearest deadline and asks to agree: "We suggest adding it to Trip to Goa (nearest deadline). [Yes] [Pick another goal]". Afterwards it says what the user chose: "You chose to save 10% of side income to Trip to Goa." Changeable in Settings. When that goal is full the rest goes to spending. Round down, e.g. 15% of ₹350 = ₹52. Each log shows "Saved ₹800 from Rapido. ₹80 went to <goal>." [Undo]. All confirmed by Shahid 26 Nov.
  - Save part of side income can be skipped (28 Nov, Shahid asked Claude to pick the better option): onboarding step 6 shows [Not now] next to the % choices. Not now saves 0% and shows "You can turn this on later in Settings." Settings then shows "Save part of side income [Off]". Reason: side income is irregular and a new user may not know a % yet; forcing a choice would push a random number.
  - Yearly lives only in How often (Shahid, 28 Nov, confirmed Claude's suggestion). The bill Type picker shows Rent / EMI / Bill / Card / Living. Picking How often Yearly puts the bill in the Yearly group automatically (engine kind yearly, money split over the paydays before it is due). Payment order is unchanged: rent, EMI, bill, card, yearly, living. Reason: Yearly in both lists let the user pick clashing answers.
  - Rule for the Bills dev task (28 Nov, Shahid asked to fix the risk): saving a bill with How often Yearly must save kind = yearly, whatever Type the user picked. Today the engine checks a saved kind first (`plan.ts:52`) and checks frequency only when kind is unset (`plan.ts:53`), so a bill saved as kind "bill" with frequency yearly would not be split over paydays. Fix in the API save code with a test, or in the engine with a failing test first. Not built yet.
  - Yearly rule must be built right (Shahid, 28 Nov): it is a required Done means item of the Bills dev task, with a test that saves a bill as Type Bill + How often Yearly and checks it is planned as yearly (split over paydays). The task is not accepted without that test passing.
  - Fix it in both places (Shahid, 28 Nov, confirmed Claude's suggestion). Engine: frequency yearly always means kind yearly (failing test first, `plan.ts:52-53`), so old data and the web app are safe too. API: save kind = yearly when How often is Yearly, with its own test.
  - Payday on the 30th: February uses 28 (29 in a leap year). Engine does this today (`dates.ts:91-100`).
  - Paise: money becomes exact to the paisa everywhere (₹500.37 petrol, ₹350.90 recharge). Stored and calculated as whole paise (Int, never floats) in DB, API and engine. Shahid's reason: users must trust every rupee the app calculates. Shahid asked Claude to pick the best option; Claude picked this over "save paise, plan in rupees" (26 Nov). Needs before Development: an engine task (all money fields and all 57 tests move to paise, tests first), new paise columns (additive, not a change to existing Int columns), new money display rules (show paise only when not .00, e.g. ₹500.37 and ₹640), and a Hermes check of `Intl.NumberFormat('en-IN')` with 2 decimals. Today's code and docs/design/style-basics.md "Money numbers" rule 3 (no decimals) stay as they are until those tasks.
  - The big Safe to spend number shows whole rupees rounded down (₹640, not ₹640.25) so it never promises money that is not there; rows and entries show exact paise. Paise move and this rule confirmed by Shahid 26 Nov.
  - Why: Shahid is the first user and tests with real numbers; many salaried people in India have side work and prepaid plans. People download the app with EMIs and bills already running, so setup must handle "already in the middle".
- 28 Nov Home feedback (Shahid, from the Home screen; not built yet):
  - Safe to spend number in the middle of the screen (centred), the hero of Home.
  - More padding at the top: the days line sits too close to the top edge.
  - Days line is wrong: it says "4 days to salary (30 Nov)" on 28 Nov. It is hard-coded text from 26 Nov in fakeHome.ts. It must come from today's date (later from the engine), and safe to spend changes with it.
  - Salary late and Unpaid leave must work on Home from the start, and Shahid wants to see them working. Salary late? opens a calendar to set the day salary will arrive. Unpaid leave? opens a calendar to mark the leave days.
  - Rename "Set aside, left after bills" to "Set aside, left after bills paid" (Shahid's wording).
  - Paid line shows the amount next to each bill, e.g. Bike EMI ₹5,688, AirFiber ₹706.82.
  - "What I did and why" is the app speaking. Shahid asked for a better heading (Claude suggestion under Open).
  - "Salary on 30 Nov refills set-asides first. [See plan]" is unclear to Shahid. Rewrite it (Claude suggestion under Open).
  - Find more design sources so the app looks better (Mobbin MCP needs a paid plan, ~₹4,000 a quarter; not bought).
  - Confirmed by Shahid (28 Nov, second message): status chip centred just below the big number; Salary late and Unpaid leave sheets with a real calendar; next task is the Home redesign, with task 014 (engine Yearly fix) waiting.
  - Sentence under the number must say plainly that the money is what is left after bills are paid and that it must last the days until the next salary (Shahid, 28 Nov: "2649 left after bills paid ... for 2 days until you receive next month salary").
  - Engine must come into the app at the same time, not only fake text (Shahid, 28 Nov: "engine should be fixed simultaneously"). Real date and real numbers come from the engine.
  - "Why this number" and "How I worked it out" rejected (Shahid: "still can be better"). Shahid's direction: "what I did for you to manage yourself better".
  - Salary line: Shahid's direction is to link it to bill priorities ("set your priorities of bills you want to pay first").
  - Design sources (28 Nov, Claude research, free): real Indian apps on the phone (CRED, Jupiter, Groww, Google Pay, Jar), Material 3 guide, Dribbble, Behance, Figma Community, Refero and NicelyDone free previews. GitHub (stars READ via gh 28 Nov): callstack/react-native-paper 14.5k (Material 3), tamagui 14.3k, wix/react-native-calendars 10.3k (multi-day marking for leave), gorhom/react-native-bottom-sheet 9.1k, react-native-reusables 8.7k (shadcn style), nativewind 8.1k, gluestack-ui 5.4k, heroui-native 3.7k, alexpate/awesome-design-systems 26.5k (design system list). @expo/ui and Reanimated are already in apps/mobile.
  - UI kit allowed (Shahid, 28 Nov: "ya chlega we could do full redesign"): a full UI component kit may replace the task 009 style rules, with a full redesign.
  - UI kit: HeroUI Native (Shahid asked Claude to decide, 28 Nov: "kit decide kr tu ... it should give good look"). Why, READ via gh 28 Nov: active (v1.1.1 on 19 Nov 2026), Apache 2.0, has the parts Home needs (bottom-sheet, card, chip, list-group, button, dialog, toast, skeleton, tabs), styled with Tailwind 4 classes via Uniwind (same Tailwind as the web app). Its peer deps fit apps/mobile today (React 19, RN 0.88, Reanimated 4.7, gesture handler 3.3, safe area 5.11, worklets 0.13); react-native-svg, tailwind-merge, tailwind-variants, uniwind and tailwindcss still to install. Fallback if it fails in Expo Go: react-native-reusables (shadcn style, NativeWind; NativeWind 5 is only rc). Kept from task 009: indigo brand, okay / tight / short colours with text, Inter with tabular numbers, money rules, 48 touch targets; these go into the HeroUI theme. Calendar stays wix/react-native-calendars, styled with the same theme.
  - Bottom sheet (Shahid, 28 Nov, during task 015): HeroUI Native's BottomSheet needs @lodev09/react-native-true-sheet, a native module that stock Expo Go cannot load (READ, heroui.com BottomSheet docs). Shahid picked "skip sheet for now": task 015 installs HeroUI without true-sheet and stays in Expo Go; the Style check shows Button, Chip, Card and Skeleton only. Open: how sheets are built later (dev build with true-sheet, or another sheet that runs in Expo Go). Tasks 016 and 018 need a sheet, so decide before them.
  - Bottom sheet in task 016? (decided, see next line; Shahid asked, 28 Nov: "bottom sheet ka bhi dekh lete kya and yehi task mai fit kr dete"). Open, not decided. Claude check (READ, npm view 28 Nov): @gorhom/bottom-sheet 5.2.14 is JS only (no native module, so it should run in Expo Go, INFERRED), peers react-native-reanimated >=3.16 or >=4 and gesture handler >=2.16.1, both met by apps/mobile; not yet proven on RN 0.88 (INFERRED). true-sheet 4.1.2 still needs a dev build. Claude suggestion (not confirmed): use @gorhom/bottom-sheet, but not inside 016, because Home opens no sheet until Salary late and Unpaid leave work (task 018) and 016 is already big; put the sheet setup and an Expo Go proof on Style check into a small task right after 016, or at the start of 018.
  - Bottom sheet decided (Shahid, 28 Nov: "1 kr de, approved", picked Claude's option 1): sheets use @gorhom/bottom-sheet, set up in its own small task 017 right after 016, proven on Style check in Expo Go like task 015. Not inside 016. New task order: 016 Home redesign, 017 bottom sheet setup, 018 engine runs in the app, 019 Salary late and Unpaid leave calendar sheets. If gorhom fails in Expo Go on RN 0.88, stop and ask Shahid (dev build with true-sheet is the other way).
  - Sheet does not open in Expo Go (Shahid, 29 Nov phone check, also after `npx expo start -c`): tapping "Open sheet" does nothing, no Metro warning, other buttons on Style check work. Shahid picked option A ("A kr"): add gorhom logging and temporary log lines to see where it fails, before deciding on true-sheet. Option B (dev build with true-sheet) not chosen for now. Result (29 Nov): cause was Sheet calling dismiss() before the first open, fixed with a shown guard in Sheet.tsx; Shahid's phone check then passed (opens, all 5 close ways, light and dark). gorhom stays; true-sheet not needed.
  - Home red screen fix (Shahid, 28 Nov, during task 016: "home pe error h red, invalid color value: invalid"; picked "Fix in global.css"): task 016 may change apps/mobile/src/global.css. It defines HeroUI Button's 4 press colours (default-hover, accent-hover, danger-hover, danger-soft-hover) per light and dark from tokens.ts, plus `--theme: default` in `@theme static`. Cause INFERRED: HeroUI builds those colours with color-mix(in oklab), and the app gets "invalid" for them; not proven on a phone yet.
  - Home phone check after task 016 (Shahid, 28 Nov): red screen gone, Home opens. Feedback:
    - Bug: number is centred but the status chip sits left. Cause READ: HeroUI `chip.css` sets `.chip__root { align-self: flex-start; }`. Fix is `className="self-center"` on the Chip (INFERRED).
    - Idea (Shahid, open): status as an icon-only circle (green / yellow / red with its icon, no word), placed centred or in the top left or top right corner of the safe to spend card. Shahid asked where. Claude view (not confirmed): keep it centred under the number with icon and word; a lone corner icon is easy to miss and the tight icon (half circle) does not explain itself. If icon-only, the screen reader label stays.
    - Wording (Shahid, open): wants "You have ₹2,649 left ..." style, asked "after all your expenses" or "bills", and "It has to last 2 days, until your salary on Mon 30 Nov." on a new line. Claude view (not confirmed): "after bills and savings", because ₹2,649 is balance minus Airtel, Savings and Emergency money; "left in your account" would be wrong (the account still has ₹9,000); "expenses" sounds like day to day spending.
    - Decided (Shahid): more padding between sections.
    - Open (Shahid asked for Claude's suggestion): "What I did for you" layout, maybe a box. Shahid asked if Claude can look at mobile screens on free platforms for research.
    - Decided (Shahid, 28 Nov: "i think add okay h"): the floating button keeps the word "Add".
    - Decided (Shahid, 28 Nov: "baki good to go kr"): status chip stays centred under the number with icon and word (Claude's pick); padding between sections goes from 24 to 32; "What I did for you" becomes a box in the ListGroup style (icon left, one line, amount right, See all as last row) in its own task; Claude makes a page comparing 3 colour directions (plum + saffron, deep navy + coral, near-black + electric blue), light and dark, in its own task; Shahid may send screenshots of apps he likes.
    - Decided (Shahid, 28 Nov: "users ko homescreen top pe ye bhi pata chale ki account mai itna h"): Home shows the bank balance near the top ("In your account ₹9,000").
    - Correction (Shahid, 28 Nov: "i dont see color update wagera when i said baki all is good to go ... what i did ... jabki maine bola do it"): "good to go" meant do it now, not later tasks. So the "What I did for you" box and the colour comparison are done in this round of 016. Colours: Claude shows 3 directions, Shahid picks, then the pick goes into tokens.ts and global.css.
    - Home layout (Shahid, 28 Nov: "home screen is messed it has too many text now, we really need to focus on design properly"): safe to spend card holds only the overline, the number, the chip and "X days until your salary". The "kept ... free to use" sentence leaves the card. Paid comes before Set aside, as amounts. Set aside section: first "₹6,351 kept for bills and savings", then the list, then at the bottom "₹2,649 is free to use". Claude adds (INFERRED, same goal of less text): the days line moves from the top into the card, the top row shows "In your account ₹9,000" with the gear, and the tight note is removed.
    - Colour options shown to Shahid (Claude, 28 Nov, page https://claude.ai/artifact/9fXNYKJ3eQsNWKpkJbFCmY, private): 1 Berry plum, 2 Ink navy, 3 Black and electric blue, plus today's indigo. Saffron and coral from the earlier list were dropped by Claude because they sit close to Tight yellow and Short red. Open: Shahid picks one; then it goes into tokens.ts and global.css.
    - Colours decided (Shahid, 28 Nov: "berry plum ... i think it looks good", then picked "Plum in both"): Berry plum replaces indigo, light plum on light phones and dark plum on dark phones. Okay, Tight and Short colours stay. Done in task 016 round 4: docs/design/style-basics.md first, then tokens.ts and global.css.
    - Round 5 feedback (Shahid, 28 Nov):
      - Paise (Shahid: "we skipped the whole paise wala thing ky ... 706. something was my fiber bill ... be specific with money"): Shahid expected decimals now. Fact READ: the 26 Nov decision puts paise in its own test-backed engine task before Development; Home still shows ₹707 for AirFiber ₹706.82. Claude suggestion (not confirmed): move the paise engine task and the paise display task up, right after 016, before 017.
      - Decided: still more padding between sections (32 to 48).
      - Decided: "Set aside, left after bills paid" heading plus "₹X kept for bills and savings" is too long; shorten. Claude's pick: one heading row "Set aside" with the total ₹6,351 on the right; the kept line is removed.
      - Bug (Shahid: "emergency money 1000 kaha se aya"): the kept line said "bills and savings", but ₹6,351 also holds Emergency money ₹1,000 (the buffer, 26 Nov "buffer ₹1,000"). Wording was wrong, the sum is right (351 + 5,000 + 1,000). Fixed by the shorter heading.
      - Decided (Shahid: "after all bill covered x would be left aisa hona chahiye"): "₹X is free to use" becomes a "left" line that ties to safe to spend: "₹2,649 left. Over 2 days that is ₹1,324 a day."
      - Engine read by Claude (28 Nov, READ plan.ts:260-330, 419-446, 607-608): the engine starts from the balance Shahid enters (plus salary if not yet in it), sets money aside top down (bills, then Emergency buffer, then goals, then spending), gives goals only what is above the spending floor, and safe to spend today = spending money left / days left, rounded down. Home's fake maths (balance minus set-asides, split over days) is close to this but skips the spending floor and how already-paid bills are handled, so the engine may give different numbers. Unchecked until the investigation runs. INFERRED
      - Question (Shahid: "what is the engine doing ... is it calculating properly"): Home numbers are hand-worked fake data, not engine output (READ, fakeHome.ts header). The engine is not in the app yet (task 018). Whether the engine gives the same numbers for these inputs is unchecked. Claude suggestion (not confirmed): a small investigation task that runs the current engine on Shahid's data for 28 Nov and compares with Home.
    - Round 6 feedback (Shahid, 28 Nov):
      - Padding 48 is too much. Claude's pick: 40 (between 32 and 48).
      - Decided: icons on Home: next to "In your account", on Paid rows, on Set aside rows, and better icons in "What I did for you".
      - Decided (Shahid: "preselect option honge ... custom mai they can choose any icons"): every preset bill type (rent, EMI, mobile, internet, electricity...) comes with its own icon automatically; a custom bill lets the user pick any icon. Goes with the bill type picker (Bills and Onboarding tasks). Home fake data uses these icons now.
      - Decided: Set aside goes back to heading then a line, no left/right row. Line: "₹6,351 is spread across bills, savings and emergency money" (Shahid asked for "spread across bill and saving"; Claude adds emergency money so the ₹1,000 is explained).
      - Decided: back to the soft box "₹2,649 is free to use". Remove "₹X a day", safe to spend already shows it.
      - Decided (Shahid's wording): salary line "On salary day (Mon 30 Nov), bills get first priority, then savings, then spending."
    - Round 7 (Shahid, 28 Nov: "all looks good now"): Home layout, icons and wording accepted. Decided: Add moves from the floating pill to the centre of the tab bar, a round button with only "+", raised a little above the bar (common centre-tab style). It replaces the floating Add pill.
    - Round 8 (Shahid, 28 Nov): in the Short preview, the gap between the red Short banner and the safe to spend card is too big; make it smaller. Claude's pick: banner and card sit together with a 16 gap. Shahid also asked if the app shows negative amounts (answer READ: no minus sign anywhere; formatRupees drops the sign, money.ts:1-2; engine keeps safe to spend at 0 or more, plan.ts:608; a shortfall is said in words, "Short by ₹151").
    - Round 9 (Shahid, 28 Nov: "safe to spend ka thoda upr se padding kam kr baki neeche se mat krna"): less space above the safe to spend block, space below stays 40. Claude's reading: the gap between the top buttons and the card (or the Short banner) goes from 40 to 24.
    - Round 10 (Shahid, 28 Nov: "thoda sa badha"): space above the safe to spend block 24 to 32.
    - Round 11 (Shahid, 28 Nov: "in your account or jo settings h ... bohot neeche aagaye ... upr ka thoda padding kam kr"): top padding insets.top + 32 is now too much. Claude's pick: insets.top + 24 (between the old 16 Shahid found too tight and 32).
    - Round 12 (Shahid, 28 Nov: "orr kam kar"): top padding 24 to 12.
    - Task order decided (Shahid, 29 Nov: "engine work after this"): 017 bottom sheet first, then the engine work: engine check investigation (run the engine on Shahid's 28 Nov data and compare with Home), paise in the engine (tests first), paise on screen. Then 018 engine runs in the app, 019 Salary late and Unpaid leave sheets.
    - Open (Shahid, 29 Nov: "we should have investigation and work in the same task right"): Shahid asks to merge the engine check and the engine fixes into one task. Claude view (not confirmed): keep task 018 as a check only, because the likely fixes (spending floor, Airtel every 28 days with no date, ₹5,000 a month goal) need Shahid's decision first, and engine changes need failing tests first (CLAUDE.md). Fixes with no decision needed can go straight into the paise engine task. Decided (Shahid, 29 Nov: "approved"): keep 018 as a check only.
    - Superseded by "Home layout" and "Round 6 feedback" above: Wording with the balance (Claude's proposal, built in 016 so Shahid can see it; Shahid asked "ya tu bol"): balance ₹9,000 is the whole account, ₹6,351 is kept for bills and savings, ₹2,649 is free to use, ₹1,324 a day. Sentence: "₹6,351 is kept for bills and savings, so ₹2,649 is free to use." new line "It has to last 2 days, until your salary on Mon 30 Nov." Short: "Your bills need more than ₹200, so ₹0 is free to use." new line "Salary comes on Mon 30 Nov." Not "You have ₹2,649 left in your account", because then two different numbers both say "in your account". Open until Shahid sees it.
    - Open (Shahid, 28 Nov: "colors are still not loving or unique"): Shahid does not like the colours yet. Brand colour direction to be explored again.
    - Shahid's answers to the open questions (29 Nov, after task 018 and the 019 plan):
      - Spending floor (Shahid: "ye question mujhe smjha nhi"): not understood yet, Claude to explain again. Still open.
      - Tight / okay / short (Shahid: "the engine should decide itself whats tight, okay and short"): no onboarding setting. The engine works out the status by itself from salary, bills, balance and spending. Shahid left the rule to Claude. Claude's pick (not confirmed yet): "normal day" = (salary minus monthly bills, goal money and Emergency money) ÷ days in the cycle; Tight when safe to spend today is below half of a normal day; Short when bills cannot be covered (as today). Rough sketch for Shahid's 28 Nov data, not engine output: normal day about ₹556, so ₹6,800 (₹224 a day) is Tight and ₹9,000 (₹1,324 a day) is Okay, the same as Home. Engine change with a failing test first.
      - 28-day bills (Shahid: "engine should calculate it itself and show next month on x day you have airtel bill to pay"): the user gives one date, then the engine works out every next date 28 days later and the app shows "Next Airtel recharge ₹351 on <date>". Same as the 26 Nov "When does it run out?" decision. Shahid confirmed it. Where the line shows (Home, Plan or Bills): open.
      - Goals (Shahid, 29 Nov): two kinds. Monthly saving ("save ₹5,000 a month", no end date) and target goal ("₹X for an iPhone", with a deadline the user can set). Goals must be flexible because some months have more spending. One or two goals at the same time. Open, Claude view (not confirmed): when money is short, the engine puts less into the goal that month and says so; a target goal spreads the missing amount over the months left.
      - Short case (Shahid: "350 h toh 350, 200 ka nikal k ky krenge"): Home shows the bill's full amount (Airtel ₹351) as needed, with "Short by ₹151", not "₹200 set aside". Decided.
      - Salary day plan (Shahid, 29 Nov): salary on the 30th is for next month. When it lands the engine sets aside EMI (3rd), the mobile recharge and AirFiber first. Today's engine already plans bills from the next salary (Next salary plan). New idea: the app may ask about money for family ("ghar pe paise dena"), for people who give money at home. Open: a fixed monthly "Family" item, or a salary-day question.
      - Old web app (Shahid: "old wala, we can remove, just what we are building currently needs to work"): the old Next.js web app in src/ can be removed. It does not need to keep working when the engine moves to paise. Only apps/mobile and the engine must work. Engine tests stay working. Removing src/ files is its own later task (engine moves to packages/engine first).
      - Colours (Shahid: "berry plum mast h but you can give me more to look"): Berry plum stays. Claude to show more colour options too.
      - "What I did for you" heading and salary line: Shahid thinks this is already improved (Home rounds after 016). Closed unless Shahid says otherwise.
      - Status chip: "looks good for now". Closed.
      - Hours per week: Shahid asked what it means. Claude to explain. Still open.
      - iOS testing: Android only, no iPhone or Mac (Shahid, 29 Nov).
      - Domain: later (Shahid, 29 Nov).
      - Payday (Shahid, 29 Nov): salary comes on the 30th every month; on a weekend it moves to a weekday. Engine must handle it (today it moves to the next working day after, dates.ts:91-100). Open: does it move to the Friday before or the Monday after?
      - Not answered yet: "Emergency buffer" vs "Emergency money" naming and engine order wording. (Answered below.)
    - Shahid's second answers (29 Nov):
      - Spending floor, decided (Shahid: "3000 for daily spending is too much ... safe to spend gets calculate at the end after everything"): no spending floor. Order on salary day: bills, then Emergency money, then goals and savings in full, and spending money is whatever is left. Safe to spend = that left over ÷ days left. Same as Home today. Engine change with a failing test first: `DEFAULT_SPENDING_FLOOR` 3,000 (validate.ts:9) and the floor in goal funding (plan.ts:443). Goals stay flexible: the user sets how much (see Goals above).
      - Tight rule, decided (Shahid: "second wala tera tight rule acha lag rha"): normal day = (salary minus bills, goal money and Emergency money) ÷ days in the cycle; Tight when safe to spend today is below half of a normal day; Short when bills cannot be covered. Replaces today's rule (plan.ts:633-634). Engine change with a failing test first.
      - Timeline (Shahid: "ye hafte mai hi kaise bhi ... once this app is ready i wanna market it, then start applying job with this on my resume"): Shahid wants it done as fast as possible, this week if he can. Hours per week not known; he is giving it full effort. Goal after launch: marketing, and the app on his resume for job applications. Fact READ (PLAN section 10): a Play Store launch needs a closed test of 14+ days with 12+ testers, so a store release this week is not possible. Claude view (not confirmed): aim for a working Android build on Shahid's phone with the real engine first, then the closed test.
      - Payday on a weekend, decided (Shahid: "payday aage aa skta mostly ... we can log right salary kab aarha h"): mostly the salary comes earlier, on the working day before. The engine default changes from "after" (dates.ts:91-100) to "before", engine change with a failing test first. The payday check-in ("Did your salary come?") and the logged salary date correct it, as decided 26 Nov.
      - Name, decided (Shahid: "emergency money rakh"): "Emergency money" everywhere the user sees it, including engine sentences (today "emergency buffer", plan.ts:62, 419, 532).
      - Where "Next Airtel recharge" shows (Shahid: "you decide the best place"). Claude's pick: on Home, the Airtel row in Set aside shows its next date ("Airtel ₹351 · 24 Dec"); on the Bills screen the row says "Next recharge 24 Dec, every 28 days"; plus the reminder one day before (26 Nov decision). Not on the Plan tab as a separate line.
      - Task order, decided (Shahid, 29 Nov: "okay"): 019 paise formatter, then paise part 2 (engine money to whole paise, all tests), then one engine rules task (no spending floor, tight rule, payday the working day before, "Emergency money" wording, failing tests first), then the engine runs in the app. Task 019 approved by Shahid 29 Nov.
      - No split, decided (Shahid, 30 Nov, after the task 024 plan: "split mat kr ek mai hi kr ache se"): the engine rules stay in ONE task (024): no spending floor, tight rule, payday the working day before, "Emergency money" wording, failing tests first. Claude's split into 024 + 025 is dropped.
      - Zero safe to spend, reopened (Shahid, 30 Nov: "you shouldnt agree with me on anything quickly ... 30k h and 32k spending h bills k saath wo scenario mai tight sahi lag rha"): the line before said Short (Shahid: "0 dikha rha toh tight q short hi hona chaiye"), and Claude agreed too fast. Claude view now: Short means money is missing for a bill, shown as "Short by ₹X" with the amount. With ₹0 to spend but every bill (rent, EMI, groceries, card) paid for, nothing is missing; goals were cut, so it is Tight, not Short. Calling it Short would show "Short by ₹0" and need a new headline. Proposed rule: Short when shortfall > 0 (bills or spending not covered); Tight when safe to spend is ₹0 or below half a normal day; else Okay. Decided (Shahid, 30 Nov: "approved"): Tight. Rule: Short when shortfall > 0; Tight when safe to spend is ₹0 or below half a normal day; else Okay. Task 024 approved.
      - Open (Claude, 30 Nov, found in task 024): late salary after the no-floor rule. Example READ (next.test "partly paid"): salary late from 6 Nov to 12 Nov, ₹6,000 of bills due 10 Nov. With no spending floor the Laptop goal took the last money, so spending money is ₹0 and nothing is held for those bills; ₹2,000 Emergency money pays part and the user is ₹4,000 short for 2 days while goal money sits set aside. Today the late-salary hold takes only from spending money (plan.ts:509-517). Choices: (A) the hold also takes from goal money this cycle, goal gets less and the app says so; (B) keep as is, show the ₹4,000 gap warning only. Claude view (not confirmed): A, because bills come before goals (25 Nov order) and the goal can catch up next month. Needs Shahid; engine change with failing test first. Decided (Shahid, 30 Nov: "A sahi lag rha h"): A. When salary is late, the hold for bills due before it also takes from this cycle's goal money; the goal gets less and the app says so. Own engine task, failing test first.
      - Open (Shahid, 30 Nov: "should we also give user the option and notification about this whenever he open his app"): tell the user and let them choose. Claude view (not confirmed): (1) no push on every app open; one push only when it happens (the user says salary is late, or sets the late date): "Salary late. ₹4,000 from your Laptop goal is kept for Money sent home (10 Nov)." (2) On Home, a card that stays until the user taps a button: "Your salary comes 12 Nov. ₹4,000 moved from Laptop to bills due 10 Nov." Buttons "Okay" and "Keep goal money" (then the bills show ₹4,000 short instead). (3) The choice is per late salary, not a Settings switch. (4) If the user moved a goal above bills (29 Nov priority decision), the hold does not take from that goal. Decided (Shahid, 30 Nov: "approved"): all four points (1) to (4). Engine part (hold takes goal money, "Keep goal money" choice, priority respected) in the late-salary engine task with failing tests first; the push and the Home card in the app task for the Salary late sheet.
      - Task 025 approved (Shahid, 30 Nov: "okay looks good"): hold takes goal money after spending money and Emergency money; per late salary input `lateSalaryKeepGoals`.
      - Hold wording, decided (Shahid, 30 Nov, after task 025 /do: "improve it then"): "Kept ₹4,000 towards the ₹6,000" sounded partial though Emergency money pays the rest. When goal money is held, the hold sentence says what Emergency money pays: full case "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹4,000 from your Laptop goal. Your Emergency money pays the other ₹2,000."; "towards the ₹T" only when hold plus Emergency money still fall short, then "Your Emergency money pays ₹2,000 more." Spending-only hold sentence unchanged. Done inside task 025 (strings were allowed to be tuned).
      - Open (Shahid, 30 Nov: "after bills and everything spend today money is less and app still has it on emergency money ... give user option, do you have some money from emergency money to spend today"): when safe to spend today is too low and Emergency money is still there, the engine detects it and the app offers to use some Emergency money today. Fact READ (plan.ts:566-571): today an expense beyond spending money is already taken from Emergency money silently, with no offer. Claude view (not confirmed): (1) Trigger: status "tight" (safe to spend below half a normal day, task 024 rule), bills covered (not "short"), Emergency money left above 0, and no late-salary hold needs that Emergency money. (2) Engine output only, it never moves money itself: an offer amount = enough to bring today up to half a normal day, at most the Emergency money left. (3) Home card: "Today is tight: ₹X to spend. You have ₹Y Emergency money. Use ₹Z today?" Buttons "Use ₹Z" and "Not now". (4) "Use" is saved as an event (Emergency money to spending), shown in History, undo allowed; Emergency money refills from the next salary first. (5) At most once a day, "Not now" hides it until tomorrow. Needs Shahid: offer amount rule (half a normal day, a full normal day, or user picks) and whether to ask once a day. Own engine task with failing tests first, after task 025.
      - Offer amount, decided (Shahid, 30 Nov: "a and c"): the offer is pre-filled with the amount that brings today up to half a normal day (at most the Emergency money left), and the user can change it to any amount up to the Emergency money left. How often, decided (Shahid, 30 Nov: "1"): at most once a day; "Not now" hides it until tomorrow, and it asks again only if tomorrow is also tight. Points (1) to (4) above (trigger, engine only offers, Home card, saved as an event with undo) are still Claude's view, not confirmed; confirm when the engine task is planned (after 025).
      - Open (Shahid, 30 Nov: "what if the user wants to change it later, do we have that option somewhere on the app"): fact READ (docs/design/wireframes.md:690): Settings has only the Emergency money amount; there is no setting for this offer and no way to use Emergency money by hand. Claude view (not confirmed): (1) Settings switch "Offer Emergency money on tight days", default On; Off means the card never shows. (2) The Emergency money row on Home (wireframes.md:250) opens a small sheet "Use some today", any day, so after "Not now" the user can still take it later the same day. Both need wireframe lines in the app task. Shahid (30 Nov: "1 and 2 ka mixture nhi kr skte hum") asks for a mix. Claude view (not confirmed): keep both, linked: the Home card gets a small "Stop these offers" link that flips the same Settings switch, and the Home Emergency money sheet shows that switch too, so the user can change it from either place.
      - Emergency money offer, decided (Shahid, 30 Nov, answered 4 questions, picked every recommended option): (1) the card shows only on a tight day (safe to spend below half a normal day), bills covered, Emergency money left, and no late-salary hold needs it; (2) the engine only offers, money moves only when the user taps "Use"; (3) "Use" is a History entry with Undo, and the next salary refills Emergency money first; (4) one switch "Offer Emergency money on tight days" (default On), reachable from 3 places: "Stop these offers" link on the card, Settings, and the Home Emergency money sheet "Use some today". With the amount (a + c) and once-a-day rules above, the feature is fully decided. Card wording stays Claude's draft, tuned in the app task. Engine task with failing tests first after 025.
      - Priority (Shahid asked, 29 Nov: "we have the option for setting priority as well right"): answer READ from PLAN 25 Nov and plan.ts. Bills: drag to reorder inside a type (`Bill.priority`, plan.ts:417); the type order rent, EMI, bill, card, yearly, living stays fixed. Goals: today ordered by nearest deadline (plan.ts:421-422), no user setting. Open: does Shahid want to set the goal order himself when there are 2 goals? (Answered below.)
      - Priority, decided (Shahid, 29 Nov: "we can set ourselves well with priority set, okay and when set it will display a message to user as well"): the user can also change the order of the bill types (rent, EMI, bill, card, yearly, living), not only the order inside a type. This replaces the 25 Nov "No order across types" rule. When the user changes it, the app shows a message. Claude suggestion for the message (not confirmed): "If money is short, bills are now paid in this order: <list>. A missed rent or EMI can cost a late fee." Engine change with a failing test first: today the type order is fixed (`KIND_ORDER`, plan.ts:33). Needs a saved order per user (UserSettings, additive).
      - Goal order, decided (Shahid, 29 Nov: "have the option for it as well", "Yes"): the user chooses which goal gets money first. Default stays nearest deadline (plan.ts:421-422). Goes into the engine rules task, failing test first.
      - Open: can the user also move Emergency money, goals or spending above a bill type, or only reorder bill types among themselves and goals among themselves? Claude view (not confirmed): bills always before Emergency money and goals, so a goal can never take rent money. (Answered below.)
      - Reorder message, decided (Shahid, 29 Nov: "yes we can add it"): wording "If money is short, bills are now paid in this order: <list>. A missed rent or EMI can cost a late fee." The order is saved per user in a new settings field (UserSettings, additive).
      - Goals above bills, decided (Shahid, 29 Nov: "goal can also go above, but it should notify user, about late fee and everything, like warning type"): the user may move a goal above a bill type. When they do, the app shows a warning about late fees and missed bills. Claude suggestion for the warning (not confirmed): "<Goal> now comes before <bill types>. If money is short, <bill> may not be paid on time and can cost a late fee." Open: show it only once when the order is changed, or also on Home in a short month when a bill is not covered because of the goal. Engine change with failing tests first (plan.ts:435 fixed order bills, buffer, goals, spending).
      - Warning words per bill type (Shahid, 29 Nov: "mobile recharge k liye konsa late fee lagta, sirf emi pe lagta na ... research how bills work in India"): Shahid is right, a prepaid recharge has no late fee. The Claude example above ("Airtel ... late fee") was wrong. Web research 29 Nov (secondary sources: bank, fintech and news blogs, not the RBI or TRAI text; READ as reported, not verified): EMI: bounce charge from the lender and the bank (about ₹200 to ₹1,200 reported), penal charges, can hurt the credit score once reported. Credit card: no late fee if paid within 3 days of the due date (RBI rule as reported), then a slab fee by amount owed, interest, credit score. Prepaid mobile recharge: no fee; outgoing calls and data stop when the plan ends, incoming may work for a while (operator decides). Electricity: late payment surcharge set by each state DISCOM, disconnection after a notice. Rent: depends on the landlord. Claude suggestion (not confirmed): each bill type gets its own warning: EMI "may bounce: bank charges and your credit score can drop", card "a late fee after 3 days, plus interest", recharge "your calls and data may stop", electricity "a late surcharge, and supply can be cut after a notice", rent "your landlord may charge late". No rupee amounts in warnings, because fees differ by bank and state. Sources to recheck before launch: RBI Master Direction on credit cards, RBI penal charges circular, TRAI prepaid rules.
      - Open (Shahid, 29 Nov: "we should not ship our docs, those are plans and private right, project related working things should only get ship"): Shahid does not want docs/ pushed. Facts READ: the repo is private (PROJECT_STATE Decisions); the 26 unpushed commits already contain docs/ files; the workflow (/next, /do, /audit, CLAUDE.md) reads docs/ from the repo; docs/ holds Shahid's real salary and bill amounts. Claude view (not confirmed): keep docs/ in the private repo (backup, workflow needs it); before the repo ever goes public, remove docs/ from history or start a clean public repo. Other choice: stop tracking docs/ (gitignore), which means rewriting the 26 local commits before the push. Decided (Shahid, 29 Nov: "A, ship with docs"): docs/ stays in the private repo and is pushed. Before the repo goes public, docs/ is removed from history or a clean public repo is made (own task).
      - Ship command renamed (Shahid, 29 Nov: "slash ship is already built in claude code skill, we need to rename our ship skill"): Claude Code's built-in /ship took over the name, so the project command .claude/commands/ship.md is now .claude/commands/release.md, run as /release. CLAUDE.md Workflow and PROJECT_STATE updated. Claude picked the name "release".
      - Web app scrapped, decided (Shahid, 29 Nov, after task 019: "web app scrap kro bhai, jo bhi h sab ab phone ... uske features and connections sab chiaye bass"): the old Next.js web app in src/ is not wanted any more. Everything moves to the phone app (apps/mobile). Its features and its connections (database, login, saving and loading data) are copied into the mobile app and the API; the web app may break meanwhile, no worries. This replaces the earlier "old wala, we can remove" line above and confirms it. Not changed: apps/web stays only as the landing, privacy and delete-account pages (section 8, store requirement). Order decided (Shahid, 29 Nov: "order bhi theek h", confirmed Claude's suggestion): (1) before deleting src/, a small investigation task lists every web app feature and connection (pages, services, API routes, DB tables, auth) with where it goes in apps/mobile or apps/api, so nothing is lost; (2) the engine moves to packages/engine first; (3) delete src/ in its own task after that, keeping prisma/schema.prisma for apps/api. Task 020 goes ahead as planned (approved 29 Nov), the feature list task comes right after it.
      - Web app not used, confirmed (Shahid, 30 Nov: "approved, no one uses the web app"): nobody uses the old web app, so src/ can be deleted. Task 023 approved.
      - Decided (Shahid, 29 Nov: "ok warnings, both"): the per-type warning words above are confirmed. The goals-above-bills warning shows both ways: once when the user changes the order, and on Home in a short month when a bill is not covered because a goal comes first.
      - Order kept, decided (Shahid, 29 Nov, after task 020: "keep the order"): after task 020 Shahid asked why paise does not show on the phone. Reason: apps/mobile has no engine yet; Home uses fake data (apps/mobile/src/data/fakeHome.ts). Claude offered to move "engine in the app" earlier (engine to packages/engine, then engine in the app). Shahid kept the order: audit 020, feature list investigation, engine to packages/engine, delete src/, engine rules task, then engine in the app with paise on screen.
      - Money limit, decided (Shahid, 30 Nov, after task 021: "keep it b for now, cap amount would 1 crore ... once we start growing we can improve it"): DB money columns stay Postgres INTEGER when they move to paise (max 2,147,483,647 paise = ₹2,14,74,836.47). Every money amount (salary, balance, bill, income, goal target and saved, entry) is capped at ₹1 crore (1,000,000,000 paise) by zod, with a plain error message. This replaces the web app's ₹10 crore MAX_EVENT_AMOUNT, which does not fit in paise. Move to BIGINT later if users need more. Found in docs/reports/021-web-app-feature-list.md F1.
      - Reminders, decided (Shahid, 30 Nov, answering the Open line from the same day: "ha ye chelga", "nhi iska zaroorat nhi payday pe puch skte sirf", "yes ye chahiye"): (1) the Payday check-in notification on payday stays ("Payday today. Did your salary come?"); (2) no "salary tomorrow" notification the day before payday; (3) every bill gets a reminder one day before its due date, not only the recharge (e.g. "Recharge due tomorrow, ₹351"). Local notifications (expo-notifications), switch in Settings "Bill due reminders".
      - Long recharge plans, decided (Shahid, 30 Nov: "the suggestion you gave is good"; first asked: "users also have to pay their mobile recharge like 1 year wala plan uske liye kuch kr rhe h ky hum"): long recharge plans. What exists, READ: How often Monthly / 28 / 56 / 84 days / Yearly; Yearly bills get money split over the paydays before the due date (28 Nov). A 365-day plan can be saved as Yearly today. Gap: 336-day plans (12 x 28 days, sold by Airtel and Jio as reported from memory, not checked) drift from the calendar, so Yearly gets the date wrong. Decided: add Every 336 days and Every 365 days to How often (day-count bills like 28 / 56 / 84), asked with "When does it run out?"; the engine splits the money over the paydays before it, like Yearly, and the reminder comes one day before. Still to check before the task: real plan lengths on the Airtel and Jio sites. Needs an engine task with failing tests first.
      - Save a little from every salary, confirmed (Shahid, 30 Nov: "ek saal k liye abhi se thodi prepare rhega dont you think it would be better"): a yearly bill or a long recharge (336 / 365 days) is saved for from every salary between now and the due date, not all in the due month. This is how the engine already works for Yearly, READ (plan.ts:370-373): each salary keeps (amount - set aside so far - paid) / salaries left, rounded up. Example: ₹3,599, 12 salaries left: about ₹300 each salary.
      - Gap found (30 Nov, Claude, while answering the line above); fix decided (Shahid, 30 Nov: "yes both, column decided"): the engine does not remember what it saved in earlier months. `setAsideSoFar` exists only inside the engine (plan.ts:149-151, used for the next salary plan); the Bill table has no column for it, so every new cycle starts again from the full amount. INFERRED from the code, not run: the ₹300 kept last month sits in the bank balance as normal money and can be shown as safe to spend, and the amount per salary grows each month (3,599 / 12, then / 11, ...). Decided fix: a saved "Set aside so far" amount per yearly or long bill, added to on every salary day by the engine's number, reset when the bill is paid, shown on Bills as "₹1,200 of ₹3,599 saved". Needs a DB column (additive) and an engine test first, in the Bills dev work.
      - Save every salary or only in the due month, decided (Shahid, 30 Nov: "we should ask user if they want to keep saving for it every single month or on the month that its gonna be due we save only"): for a yearly bill or a long recharge (336 / 365 days) the app asks the user to pick: save a bit from every salary, or keep the whole amount from the salary before it is due. Today's engine only does "every salary" for Yearly (plan.ts:370-373), so "only in the due month" needs an engine change with a failing test first. Claude suggestions, confirmed (Shahid, 30 Nov: "suggestions ok"): the question shows both numbers ("₹300 from every salary" or "₹3,600 from the November salary"); default "every salary"; with "only in the due month", that month warns early if the bill makes it short; the user can change it later on Bills. The "set aside so far" column (decided, line above) is needed for the "every salary" choice.
      - Same "forgets" check, done (30 Nov, Shahid asked: "kisi ka kuch aisa issue h kya dekh le"). READ from plan.ts, settings-service.ts, schema.prisma: (1) Yearly bills: forget, no column (line above). (2) Goals: the Goal table has savedAmount, but nothing adds to it automatically, only the user editing it (settings-service.ts:218-243; plan.ts:153 adds goal money only inside the next salary plan preview). So goal money kept last month can also look like spending money unless the user updates Saved. Already planned fix: the Salary received goal prompt "Did you save it? [Yes, add ₹X]" and the "Add goal money automatically" switch (PLAN section 6, 25 Nov). (3) Emergency money: a fixed level kept each cycle, not added up, so it does not need memory. INFERRED (plan.ts:419, comment at plan.ts:145). (4) 28 / 56 / 84-day bills: not built yet; 56 and 84 will need the same memory if they are split across salaries. INFERRED. (5) Already known: logging Salary received clears unpaid leave and the late date and Undo does not bring them back; leave dates are not stored, only a count (CLAUDE.md Gotchas).
      - Goal money memory, decided (Shahid, 30 Nov: "toh do this as well", about goal money kept last month looking like spending money): the goal fix is built in the same work as the yearly "Set aside so far" column, not later, so both kinds of kept money are remembered from the start. The fix is the already planned Salary received goal prompt ("Did you save it? [Yes, add ₹X]") and the "Add goal money automatically" switch, which add the engine's amount to Goal.savedAmount (PLAN section 6, 25 Nov). Needs an engine test first. Task order for this: open, set by /next after the engine move.
      - Reminder for yearly and long bills, confirmed (Shahid, 30 Nov: "ek din phele wala bhi rhega na"): yes. The one-day-before reminder (decided 30 Nov for every bill) also covers yearly bills and 336 / 365-day recharges, whichever saving choice the user picked. The early "this month will be short" warning for "only in the due month" is extra, not instead of it.
      - Paise DB task, decided (Shahid, 30 Nov: "include it yrr", about the ₹1 crore cap and the paise DB columns having no task): both get a planned task. One task: the ₹1 crore cap (1,000,000,000 paise) in the zod money fields and paise money columns in the DB (additive, Int), with zod changed from "whole rupees" to paise. It is part of the apps/api work, since the web app in src/ is being deleted. Its place in the order is set by /next; it is listed in PROJECT_STATE Next step so it is not lost.
      - Claude subscription, decided (Shahid, 2 Dec: "2399 my montly claude subscription as well at 2 of every month need to add it as well as im the first user"): Shahid's real data gets a new monthly bill: Claude subscription ₹2,399, due the 2nd of every month. Type: bill (no preset chip; a custom bill). Added to the Home fake data (apps/mobile/src/data/fakeHome.ts) as already paid this cycle (2 Nov is inside 30 Oct to 30 Nov), so Home's set-aside and safe-to-spend numbers do not change. When the engine runs in the app with Shahid's data, this bill is part of it.
      - Report 026 "Found, not fixed" (Shahid, 2 Dec: "not fixed wala fix krte"): fix them now, outside the /do task flow: CLAUDE.md test count, a two-goal wording test, a test that the late-hold split adds up to the hold. The wording mismatch ("from your Laptop goal" this month vs "Laptop goal money" in the next plan) was put to Shahid with the two-goal sentence "from this month's Laptop and Bike goal money and Emergency money" (two "and"s). Decided (Shahid, 2 Dec: "Leave as is"): keep both wordings and the two-goal sentence as they are; the test records it.
      - Task 027 not split, decided (Shahid, 2 Dec: "na part 2 bhi isme hi include kr"): one task does both: apps/mobile imports @spendura/engine (Style check "Engine check" card) AND Home reads the engine with today's India date and shows paise. Not split into part 1 and part 2.
      - Home engine input, decided (Shahid, 2 Dec, answered 3 questions): (1) Home uses Shahid's real balance as of 2 Dec (amount still to be given by Shahid); (2) Claude subscription ₹2,399 (due 2 Dec) is already paid this cycle; Bike EMI (3rd), AirFiber (16th) and Airtel are not; (3) the Okay / Tight / Short preview buttons stay and each feeds a different balance into the engine (Okay = the real balance, Tight and Short = test balances), so all 3 looks show real engine numbers.
      - Changed (Shahid, 2 Dec: "tight and short button stays q ab, lekin, i have already previewed it so it doesnt need it anymore", "18000, todays balance"): (3) above is replaced: the Okay / Tight / Short preview buttons are removed from Home; Home shows only the real balance. Real balance as of 2 Dec: ₹18,000 (1800000 paise), after the Claude subscription went out.
      - Airtel amount, corrected (Shahid, 3 Dec: "im not seeing paise for airtel 350.90, maine sab paise wale tujhe ache se bataya tha na"): Airtel is ₹350.90 (35090 paise), as in the 25 Nov data line, not ₹351. Task 027 had carried ₹351 over from the whole-rupee report 018. Fixed in apps/mobile/src/data/shahidData.ts. Rule: real amounts come from this PLAN with their paise, never from rupee-era reports.
      - Due-day check, decided (Shahid, 3 Dec: "on each day of the emi is it paid, user will have the option to yes or not yet, if yes it gets into paid this cycle from set aside"): on each bill's due day the app asks if it is paid, as a notification and on Home. [Yes] moves the bill from Set aside to Paid this cycle (logged as Bill paid, so the engine counts it). [Not yet] keeps it in Set aside. This is on top of the one-day-before reminder (30 Nov). Not in PLAN before 3 Dec (READ); Shahid remembered telling it.
      - Tap a Set aside row, decided (Shahid, 3 Dec: "we can then later tap on set aside and it opens a screen or a pop up"): tapping a bill in Set aside opens a sheet. Before the due date it says how many days are left; on the due day it asks if it is paid; after a "Not yet" it asks again. Wording left to Claude (Shahid: "you decide the wording").
      - Edit from Set aside, decided (Shahid, 3 Dec: "if someone putted the wrong number we can edit those from here as well", "edit emergency money and goal money then it calculates the today spend again"): the Set aside sheet also lets the user fix a bill's amount, change Emergency money and change goal money; the engine then works out safe to spend again. The app does no maths.
      - Open (Claude suggestion, not confirmed, 3 Dec): wording. Notification on the due day: "Bike EMI ₹5,688 is due today. Paid it?" [Yes, paid] [Not yet]. Sheet before the due date: "Bike EMI · ₹5,688 · due in 3 days (Thu 3 Dec)" with [Mark as paid] [Edit amount]. Sheet on the due day: "Due today. Have you paid it?" [Yes, paid] [Not yet]. After the due date, not paid: "Was due 3 Dec. Have you paid it?" [Yes, paid] [Not yet]; the row shows "overdue" in words, not only colour. Emergency money sheet: "Emergency money ₹1,000. Kept for surprises until salary." [Edit amount]. Goal sheet: "Savings ₹5,000 this month" [Edit amount].
      - Bike EMI paid and balance, decided (Shahid, 3 Dec: "5688 got cut raat ko hi bike ka emi"; asked if ₹18,000 was before the cut: "Yes, about ₹12,312 now"): Home balance is ₹12,312 (1231200 paise) as of 3 Dec. Claude subscription and Bike EMI are paid this cycle; AirFiber (16th) and Airtel not yet.
      - Edit bill amount from Set aside, decided (Shahid, 3 Dec, picked "Every month"): fixing a wrong amount changes the bill itself for every month, same as editing it on the Bills tab.
      - Open (questions for Shahid, 3 Dec): (1) answered above (every month).
      - Paid flow, decided (Shahid, 3 Dec, answering Open (2) and the wording): (a) A wrong tap must not record a payment by mistake (Shahid: "galti se na ho toh ek sure wala bhi daal dete kya"). (b) A bill can be marked paid before its due date (Shahid: "they can pay it early"), so the Set aside sheet keeps a paid option, with better button words. (c) Paid amount: one simple "Yes" for the usual amount; a second button for a different amount turns the amount into an edit box on the same screen (pre-filled, e.g. ₹706.82), and the button becomes a tick to save (Shahid: "if they have paid something else, wo button click kr k same jo 706.82 wo udr hi screen pe they can edit ... it will change the button to tick"). Claude may suggest an easier flow.
      - Open (Claude suggestion, not confirmed, 3 Dec): (a) instead of an "Are you sure?" step, record at once and show "Bike EMI marked paid. [Undo]" for a few seconds (one tap, still safe from wrong taps); or keep a sure step if Shahid prefers. (b) Sheet before the due date: "Airtel ₹350.90 · due Tue 29 Dec, in 26 days" with [Paid already] [Edit bill] [Close]. (c) Paid sheet: "Did you pay ₹706.82 for AirFiber?" [Yes, ₹706.82] [Paid a different amount]; the second turns into an amount box with the keyboard open and a button "✓ Save ₹750" that shows the typed amount. A different amount counts only this time; the bill amount stays the same (edit the bill to change every month).
      - Paid flow wording, decided (Shahid, 3 Dec: "baki sab okay h"): (b) and (c) of the Open line above are confirmed: Set aside sheet before the due date "Airtel ₹350.90 · due Tue 29 Dec, in 26 days" [Paid already] [Edit bill] [Close]; paid sheet "Did you pay ₹706.82 for AirFiber?" [Yes, ₹706.82] [Paid a different amount] -> amount box on the same screen, button "✓ Save ₹750"; a different amount counts only this time.
      - Fix a payment later, decided (Shahid, 3 Dec: "undo wala fir bhi scary h like it will record it do we have a option edit those as well?"): a recorded payment can be changed any time, not only during the Undo strip. Undo alone is not enough for Shahid.
      - Paid row sheet, decided (Shahid, 3 Dec: "okay", to the line below; was Open): tap a row in Paid this cycle to open "Bike EMI · paid ₹5,688 on 3 Dec" [Change amount] [Not paid yet] [Close]. Not paid yet moves the bill back to Set aside and the engine works out safe to spend again. Keep the 5-second Undo strip as well, plus the same edit from Entry history. Engine: a payment is an event, so changing or removing it is supported (INFERRED: the engine rebuilds the plan from events each time); the app side needs saved events (no store yet).
      - Open questions, rest (3 Dec): (2) answered above (Paid flow (c)). (3) Goal money edit means "₹X a month", but the engine plans goals from target and deadline; a monthly-amount goal is the "monthly saving goals" engine change (out of scope in task 027) and needs failing tests first. (4) Saving these edits needs a store (no DB or AsyncStorage yet, task 027 out of scope).
      - Open (Shahid, 3 Dec, on task 028: "why not for goal and emergency, that we are short for this much money for goal and emergency"): when money is short, also tell how much the goal and Emergency money are missing. Claude view (not confirmed): keep task 028 to bills only; Short means a bill is not covered, and the engine cuts goal and Emergency money on purpose to cover bills, so they are "paused", not "short". Possible later wording: "Savings ₹5,000 paused this cycle" / "Emergency money ₹1,000 paused", from the engine's target and its cut decision. Per-row "Short by" on bills: not needed now (banner already gives the engine's shortfall).
      - Decided (Shahid, 3 Dec: "saved data wala bhi kr denge and goal as x a month wo engine work bhi"): two tasks are coming: (1) saved data (a store, so edits to bills, Emergency money and goal money and recorded payments are kept); (2) engine: goal as "₹X a month" (monthly saving goal, no end date), failing tests first. Both come after task 028. Order decided 3 Dec (line below): goal engine first, then saved data.
      - Decided (Shahid, 3 Dec: "order jo h next task ka ek mai kr de", then "theek h"): Shahid asked to do saved data and the "goal as ₹X a month" engine work in one task. Claude view (not confirmed): keep two tasks. They touch different parts (engine with failing tests first vs app storage with a new Expo package), together likely over 10 files, and an audit of both at once is weaker. Suggested order: goal engine task first (engine only, tests, no install), then saved data (which then saves the monthly goal amount too). Decided (Shahid, 3 Dec: "theek h"): two tasks, in this order.
      - Monthly saving goal, decided (Shahid, 3 Dec, on task 029: "1 okay", "2 okay"): (1) dated goals come first by nearest deadline, then monthly goals in the order given, so when money is short a monthly goal is cut first; the later "user chooses goal order" work can change this. (2) Decision sentence for a monthly goal: "Put ₹5,000 towards your Savings goal (₹5,000 a month)."; target goal sentence unchanged.
      - Reopened (Shahid, 3 Dec, after the iPhone ₹8,000 / Savings ₹5,000 example: "tight month h toh iphone ka bhi hum kam kr skte h saving amount for a time, user should have flexiblity cause he also need to spend some amount daily", "zaroori nhi har month he can save 8000", "if something is tight, he should get some suggestion as well"): point (1) above is no longer decided. Shahid wants: in a tight month a dated goal (iPhone) can also get less, not only the monthly goal; the user keeps some daily spending money; the app gives a suggestion when things are tight. Open: (a) does the engine cut goals by itself or only suggest and let the user pick; (b) how much daily spending is protected (this touches the 30 Nov "no spending floor" decision, PLAN line on Spending floor); (c) whether only Savings is cut or both. Claude view (not confirmed): engine suggests, user picks ("Tight this month. Put ₹3,000 less into iPhone? The missing ₹3,000 is spread over the months left." [Yes] [No]); protect spending only down to half a normal day (the tight line), not a fixed ₹3,000; a dated goal that gets less spreads the missing amount over its months left (the engine already does this next month, plan.ts:425-426, INFERRED). Task 029 (monthly goal field) can go ahead; flexible goals and the suggestion become their own engine task with failing tests.
      - Flexible goals in a tight month, decided (Shahid, 3 Dec, picked all three suggested options): (a) the engine only suggests and the user picks; goals stay full until the user says Yes, e.g. "Tight this month. Put ₹3,000 less into iPhone? The ₹3,000 is spread over the months left." [Yes] [No]. (b) Savings (monthly goal) gives first, then iPhone (dated goal) only if still tight; a dated goal's missing amount spreads over its months left. (c) Daily money to protect is half a normal day (the Tight line; about ₹278 for Shahid's data, from the ₹556 normal day sketch), not a fixed amount. How they fit (INFERRED, check in the task): the suggestion shows when the plan is Tight, and its amount is what brings safe to spend back up to half a normal day, taken from Savings first, then iPhone; the engine works out the amount. The 30 Nov "no spending floor" rule stays for the plan itself. Own engine task after 029, failing tests first. So point (1) of the Monthly saving goal line holds again for the plan order.
      - Task order after 029, decided (Shahid, 3 Dec: "you decide which task we can take first"; Claude picked): (1) engine tight-month suggestion task, because it is engine only like 029, builds on the same goal code and tests, and needs no install; (2) saved data task, which can then save the monthly goal amount and the user's Yes to a suggestion; (3) paid flow, which needs saved data.
  - Task order after the kit pick (28 Nov): 015 kit setup and proof in Expo Go; 016 Home redesign in HeroUI (wording above); 017 engine runs in the app; 018 Salary late and Unpaid leave calendar sheets; then 014 (engine Yearly fix).
  - Shahid said "rest looks good" (28 Nov) to the proposals below: sentence wording, days line, "What I did for you", salary line with [Change bill order] and [See next month's plan], the 015 / 016 / 017 split, and wix/react-native-calendars for the calendar. Kept as confirmed.
  - Proposals (confirmed by Shahid 28 Nov, see line above):
    - Sentence: "You have ₹2,649 left after bills are paid. It has to last 2 days, until your salary on Mon 30 Nov." "You have" instead of bank / account / wallet, because the balance the user types can be bank, UPI and cash together.
    - Days line: "2 days to salary · Mon 30 Nov".
    - Decisions heading: "What I did for you" (from Shahid's idea); each line still says why.
    - Salary line: "On salary day (Mon 30 Nov) your bills get paid first, then savings, then spending." Buttons [Change bill order] (opens Bills; order only inside a type, the type order stays fixed for safety) and [See next month's plan].
    - Split (old numbers; the task order line above is current: 016 Home, 017 engine, 018 sheets): task 015 Home layout and wording with hand-worked fake numbers for 28 Nov; task 016 engine runs in the app (date and numbers from the engine, needs the fixtures Prisma import fixed); task 017 Salary late and Unpaid leave calendar sheets wired to the engine. The app never works out money itself.
    - Calendar: wix/react-native-calendars for marking leave days; no other new UI library for now.
- Reminders: bill due, payday, "you are spending fast" (local notifications)
- AI quick add from plain text ("450 swiggy", "paid 1200 electricity")
- Settings: buffer, spending floor, holiday list, dark mode
- Works offline for viewing; syncs when online

**v1.1:** categories and monthly chart, multiple accounts and cards, paste bank SMS/UPI message (AI), screenshot/receipt scan (AI), monthly review (AI).

**v2:** "Can I afford it?" chat, statement PDF import, Hindi/Hinglish UI and voice, home screen widget, iOS (if not earlier).

**Later:** shared household budget, Account Aggregator linking, paid plan.

**Not doing:** auto-reading SMS (Play restricts SMS permissions).

## 7. AI features

Rule: AI reads and explains; engine calculates. Every AI output is a structured entry checked by zod and confirmed by the user, or plain words over engine output.

| Feature | Version |
| --- | --- |
| Smart quick add | v1 |
| Auto category | v1.1 |
| Paste SMS / UPI message | v1.1 |
| Receipt / screenshot scan | v1.1 |
| Monthly review | v1.1 |
| Can I afford it? | v2 |
| Bill detection | v2 |
| Voice entry Hindi / Hinglish | v2 |
| Smart nudges (rules, no AI) | v1 |

Provider: small fast model (Gemini Flash/Flash-Lite or Claude Haiku) behind one server-side `ai` service. Free tiers that train on data only while Shahid is the sole tester; paid tier with hard cap before real users. Send only amounts, merchants, dates. Per-user daily limit (e.g. 30 calls) and monthly budget alert. Key only on the server.

## 8. Architecture

```
repo/
  apps/mobile     Expo app (Android + iOS)
  apps/api        Backend API (Hono or Fastify, Node, TypeScript)
  apps/web        Next.js: landing page, privacy policy, delete-account page
  packages/engine The money engine + its tests
  packages/shared zod schemas and types used by app and API
```

Tooling: pnpm workspaces + Turborepo.

| Layer | Choice |
| --- | --- |
| Mobile | Expo (latest SDK), Expo Router, TypeScript |
| Mobile UI | NativeWind or Tamagui |
| Server data | TanStack Query |
| Local state | Zustand |
| Forms | react-hook-form + zod (shared schemas) |
| Local storage | expo-secure-store (tokens), MMKV or SQLite (offline cache) |
| Notifications | expo-notifications (local first) |
| Backend | Hono or Fastify, Prisma, zod |
| Database | Neon PostgreSQL |
| Auth | Clerk |
| AI | Server-side `ai` service |
| Errors | Sentry |
| Analytics | PostHog |
| Builds | EAS Build + EAS Submit |
| API hosting | Railway, Render or Fly.io, Singapore region (pick at build time) |

Free-tier limits not checked; check each pricing page on signup day.

**Key flows**

- Auth: app signs in with Clerk, sends `Authorization: Bearer <token>`, API verifies and maps to `user.id`. Never accept `userId` from the client.
- Plan: API loads user data, runs `packages/engine`, returns plan. App caches it and can run the engine locally offline.
- Offline entries: saved locally with client-generated id, synced idempotently.
- AI quick add: app sends text, API calls model, zod validates JSON, returns draft, user confirms.

**DB changes for v1 (additive)**

- `Account` and `accountId` on Event
- `Category` and `categoryId` on Event
- `UserSettings`: buffer (emergency money), spending floor, holiday region, side-income save % and its goal, payday rule when the day is a weekend or holiday (before / after, learned), leftovers choice (Ask me / Always keep / Always save), "Add goal money automatically" switch
- Paise: new whole-paise Int columns for every money field (additive), see the 26 Nov paise decision
- Unpaid leave dates (not only a count), for the calendar and History
- `Holiday` (per region, plus user custom)
- `clientId` on Event for offline sync
- `AiUsage` (user, day, count)
- `deletedAt` handling for account deletion
- `kind` on Bill (saved type, overrides the name guess)
- Bill frequency in days (28 / 56 / 84) and optional due date; `emisLeft` on Bill
- Income: month (yearly), date (one-off), "sure to come" flag, and the Irregular type
- Event type for moving money to savings (leftover money and side-income save %)

## 9. Design phase

1. Write the 5 core user stories (one line each).
2. Look at 3 or 4 money apps; note good and bad patterns. Copy patterns, never looks.
3. Low-fi wireframes: Onboarding (4 steps), Home, Quick add sheet, Bills, Goals, Entry history, Settings, Delete account.
4. Style basics: one brand colour, one font, light and dark mode, big numbers for money, colour + text for warnings.
5. High-fi mockups of Home and Onboarding only.
6. Clickable prototype, test with 5 friends.

Design decisions so far (details in docs/design/ and docs/PROJECT_STATE.md):
- The app lives in apps/mobile (Expo Router, TypeScript, latest SDK, Expo Go). Steps 5 and 6 are built in this real app, not in static mockups or a separate prototype folder, so the work carries straight into development (Shahid, 26 Nov).
- Colour: deep indigo #3730A3 (dark #A5B4FC), slate neutrals. Font: Inter with tabular numbers (checked on Android). Icons: Ionicons.
- Navigation: 4 bottom tabs Home, Plan, Budget, History. Settings from a gear on Home. Floating "+ Add" on Home only. Tab name "Budget" (Shahid, 28 Nov, replaces "Money": it holds bills going out, income coming in and goals for saving).
- Home fake data uses Shahid's real salary and bills: salary ₹30,000 on the 30th; bike EMI ₹5,688 on the 3rd (started 3 Feb 2026, ends 3 Dec 2027, 23 total, 13 left after 3 Nov 2026, loan ₹1,04,703); Joi AirFiber ₹706.82 on the 16th, monthly; Airtel recharge ₹350.90 every 28 days, date not known yet; goal save ₹5,000 a month; emergency money ₹1,000. Bank balance not given yet. Task file: docs/tasks/013-tab-bar-settings-real-data.md.
- Next design work (26 Nov): a wireframes task that draws the 26 Nov decisions (section 6) before high-fi Onboarding, like task 006 did for the 25 Nov decisions.
- Shahid's real numbers will sit in the repo as fake data. Remove them before any public release or public repo.
- Repo stays private. Before anything goes public, decide what stays out: .claude/ (commands, agents, skills), docs/tasks, docs/reports, docs/audits, docs/design (Shahid asked 26 Nov; not yet decided).
- Motion: one moment only (safe-to-spend number counts in after a change), no 3D (Shahid asked 25 Nov).
- Motion widened (Shahid, 28 Nov: "i want smooth animation behind screens and loading"). Replaces "one moment only". Still no 3D. Smooth screen transitions (Stack push and back, tab switch, bottom sheets sliding up) and smooth loading (skeleton placeholders, no blank screen or bare spinner), plus the safe-to-spend count-in. Built with HeroUI Native (skeleton; its bottom-sheet needs true-sheet, see the 28 Nov Bottom sheet line) and Reanimated, already in apps/mobile. Open (Claude suggestions, not confirmed): 200 to 300 ms ease-out; respect the phone's Reduce motion setting. "Behind screens" means smooth transitions between screens, not a moving background (Shahid confirmed, 28 Nov). No animated background.
- Safe to spend count-up on app open (Shahid, 28 Nov): when the app opens, the big number counts fast from ₹0 up to the real amount and stops. Also counts to the new amount after a change (already planned). Confirmed by Shahid ("ok", 28 Nov): about 600 to 800 ms, fast at the start and slowing at the end; only on a cold open, not every tab switch back to Home; Inter tabular numbers so digits do not jump; Reduce motion on = show the number straight away; the screen reader reads only the final amount; display only, the engine amount is never changed by the animation.

Store assets at the same time: icon 1024x1024, Play feature graphic 1024x500, 4 to 6 screenshots per store, short and long description.

## 10. Roadmap

Timeline assumes [X] hours a week. Targets, not promises.

| Phase | When | What | Done when |
| --- | --- | --- | --- |
| 0. Prep | to 10 Dec | Name, user stories, wireframes. No heavy coding (Fixora demo) | Name + wireframes |
| 1. Foundation | 11 to 31 Dec | Monorepo, engine to `packages/engine` (tests pass), CI, lint, API skeleton with Clerk, DB migrations | Tests green in CI; login via API |
| 2. Backend v1 | Jan wk 1-2 | All REST routes, onboarding API, settings, holidays, rate limits, user-isolation tests, account deletion | Every v1 feature callable via API, tested |
| 3. Mobile v1 | Jan wk 3 to Feb wk 2 | Onboarding, home, quick add, bills, goals, settings, offline cache, reminders | Shahid uses it daily |
| 4. AI v1 | Feb wk 3-4 | Smart quick add, usage limits, cost alerts | Works on 50 real entries; wrong ones caught at confirm |
| 5. Hardening | Early Mar | Sentry, analytics, security checklist, privacy policy, store assets | Checklist done |
| 6. Closed test | Mar (14+ days) | Play closed test, 12+ testers | Production access granted |
| 7. Android launch | Late Mar / Apr | Release + marketing | Live on Play Store |
| 8. v1.1 + iOS | Apr to May | v1.1, Apple account, TestFlight, review | Live on App Store |

Every feature on its own branch with a PR.

## 11. Quality tools

On every PR: GitHub Actions CI (typecheck, lint, tests), CodeRabbit (paid for private, check), SonarCloud (free for public, check), Dependabot + CodeQL, Codecov.
Laptop: ESLint + Prettier (or Biome), TS strict, Husky + lint-staged, Vitest, React Native Testing Library, Maestro E2E.
After launch: Sentry, Play pre-launch report, PostHog.
Gates: engine coverage above 90%, every API route has a user-isolation test, no merge with failing CI.

## 12. Security, privacy, DPDP

Checklist: HTTPS only; tokens in secure storage; short-lived access + refresh; logout everywhere; rate limits on auth and AI; every query scoped by `user.id` with tests; zod everywhere; secrets in host env vars; separate dev and prod DBs; daily backups + one tested restore; optional biometric app lock; no personal data in logs or Sentry; real account deletion + web page for it.

DPDP: Rules notified 13 Nov 2025, most obligations from 13 May 2027. Build in: clear notice at sign-up, easy consent withdrawal and deletion, collect only what is needed (no phone, contacts, SMS), breach response note, know data region and processors. Get a one-time legal review before monetising or a few thousand users.

Add "budgeting tool, not financial advice" in app and listing.

## 13. Store requirements

Google Play: US$25 once; personal accounts need closed test with 12+ testers for 14 days; financial features declaration; data safety form; in-app + web account deletion; privacy policy URL; content rating, 18+, reviewer demo login; current target API level; declare AI features.

Apple: US$99/year, enroll early via Apple Developer app; EAS builds in cloud but testing needs iPhone or Mac [yes/no]; Sign in with Apple if Google login offered (verify); in-app deletion, privacy labels, demo account; TestFlight.

Both: honest screenshots and descriptions, no keyword stuffing.

## 14. Budget

One-time/yearly: Play US$25 (~₹2,200), domain ~₹800 to ₹1,500/yr, Apple US$99/yr (~₹8,500) only for iOS, design ₹0.
Monthly while Shahid is main user: about ₹0 to ₹800 (EAS free, DB free tier, API host ₹0 to ₹500, Clerk free, AI capped ₹0 to ₹300, monitoring free tiers).
Set a spending alert on every paid service on day one.

## 15. Marketing

Before launch: landing page with waitlist, build in public on LinkedIn/X, recruit 20+ testers (keep 12+ active with WhatsApp group), short Hinglish reels.
Launch week: honest Play listing with natural keywords, Reddit personal finance India and Product Hunt (follow rules), ask testers for reviews.
After: payday reminder for retention, shareable safe-to-spend card (no amounts unless chosen), watch sign-ups / day-7 retention / WAU, talk to 5 users a month.
Shahid's edge (25 Nov): marketing is the special part. Start with people in his own connections using the app daily.
Money later: free core forever, optional Pro. Never sell data, never push loans.

## 16. Risks

| Risk | Response |
| --- | --- |
| Burnout (night shift + Fixora + this) | Small v1, fixed weekly hours |
| Can't keep 12 testers for 14 days | Recruit 20, WhatsApp group, daily tasks |
| AI gives wrong entry | User confirms; engine does maths |
| Free tiers change | Vendors behind one module; spending alerts |
| Apple enrollment trouble | Start early |
| Store rejection | Follow section 13 |

Open: app in Shahid's words, hours per week, domain (later, 29 Nov), repo public or private. iPhone/Mac: none, Android only (Shahid, 29 Nov).
