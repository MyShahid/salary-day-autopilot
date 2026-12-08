# PROJECT_STATE: Spendura

Last updated: 7 Dec 2026 (task 037 accepted)
Current phase: Phase 2: Design
Source of truth: this file in the repo. The claude.ai Project copy is a mirror for phase-gate chats.

## What it is
Mobile app (Android first, then iOS) for salaried people in India. Tells them what is safe to spend until the next salary and explains every decision in plain words. Started as "Salary Day Autopilot" at the MedaVida AI Hackathon (31 Oct 2026). Shahid is the first user.

## Decisions
- Name: Spendura (working name). Store, domain and trademark checks pending.
- Mobile: Expo React Native. Backend: separate TypeScript API (Hono or Fastify) + Prisma.
- Auth: Clerk. DB: Neon PostgreSQL, AWS Singapore; API host in Singapore too.
- Money engine: move src/lib/engine to packages/engine, shared by app and API.
- AI reads input and explains results. The engine does all maths.
- Business: free at launch, paid later. Core safe-to-spend free forever. Entitlement checks from day one.
- MedaVida: written permission not needed (Shahid's call). Repo private. Re-read contract Sections 3 and 13 before public launch.
- Work order: Survey, Design, Shahid approves, Development.
- 20 Nov 2026: work moves into Claude CLI. Loop: /next, /do, /audit (fresh subagent), /release (was /ship until 29 Nov; renamed because Claude Code has a built-in /ship). Reports live in docs/, not pasted into chat. All output in short English. Chat Claude only for phase gates and "do not push" audits.
- 26 Nov 2026: target is salaried people only (side income yes, no gig worker mode). Money becomes exact to the paisa (whole paise Int) before Development. Full list of 26 Nov product decisions: docs/PLAN.md section 6.
- 26 Nov 2026: every idea or decision from chat goes into docs/PLAN.md the same turn (rule in CLAUDE.md Workflow).

## Known fixes needed (from planning, READ unless marked)
- Cookie auth will not work for mobile.
- Writes go through Server Actions.
- Sign-up fills the account with fake sample data.
- Holidays hardcoded. Emergency money is a fixed value (spending floor removed in task 024).
- No rate limiting. No CI.
- No password reset or account deletion (INFERRED from grep).

## Done log
- 15 Nov: planning done, plan doc written.
- 20 Nov: full survey run, saved to docs/reports/000-survey.md. Workflow kit added (CLAUDE.md, skills, auditor agent, settings).
- 20 Nov: task 001 accepted (CLAUDE.md Commands and Gotchas filled). Audit: looks good.
- 20 Nov: Survey phase confirmed by Shahid. Phase 2: Design started.
- 25 Nov: task 002 accepted (5 core user stories, docs/design/user-stories.md). Audit: looks good with quick fixes, applied.
- 25 Nov: task 003 accepted (competitor review of 4 apps, docs/design/competitor-review.md). Audit: looks good with quick fixes, applied.
- 25 Nov: task 004 accepted (wireframes part 1: Onboarding, Home, Quick add, docs/design/wireframes.md). Audit: looks good with quick fixes, applied.
- 25 Nov: task 005 accepted (wireframes part 2: Bills, Incomes, Goals, Next salary plan, Entry history, Settings, Delete account, Late and Unpaid leave sheets). Audit: looks good with quick fixes, applied.
- 26 Nov: task 006 accepted (Shahid's 25 Nov decisions applied to wireframes and PLAN v1 scope). Audit: looks good with quick fixes, applied.
- 26 Nov: task 007 accepted (last wireframe gaps closed: Onboarding step 4 type, Home goal line, Salary received goal prompt). Audit: looks good with quick fixes, applied.
- 26 Nov: task 008 accepted (design research: skill pick, inspiration apps, palette, font, navigation, docs/design/design-research.md). Audit: looks good with quick fixes, applied.
- 26 Nov: task 009 accepted (style basics: colour tokens, status chips, Inter type scale, money format, spacing, components, light and dark, docs/design/style-basics.md). Audit: looks good with quick fixes, applied.
- 26 Nov: task 010 accepted (Expo app in apps/mobile, SDK 58, Expo Router, style tokens, Inter, StatusChip, Style check screen). Audit: looks good with quick fixes, applied.
- 26 Nov: task 010 phone check (Expo Go, Android, SDK 58): Inter tabular-nums PASS at 48 Bold and 16 Regular, so Inter stays and Manrope is not needed. Hermes Intl PASS for NumberFormat('en-IN') (1,25,000) and DateTimeFormat('en-IN', timeZone Asia/Kolkata). Other Intl calls the engine uses are still unchecked. Icons: Ionicons via @expo/vector-icons. style-basics.md Open questions 1 to 3 and the CLAUDE.md Hermes gotcha updated to match.
- 26 Nov: task 011 accepted (first Home screen with fake okay / tight / short data, Button, ListRow, AddButton, Style check on its own route). Audit: looks good. Not yet seen on a phone.
- 28 Nov: task 011 phone check (Expo Go, Android): PASS, Shahid's word in chat. Screenshots were shared in an earlier chat but not saved in the repo.
- 28 Nov: task 012 accepted (26 Nov decisions drawn in wireframes.md: 6-step onboarding, bill chips, 28-day bills, emergency money, side income and save %, payday check-in, leave calendar). Audit: looks good.
- 28 Nov: task 013 accepted (4-tab bar Home, Plan, Budget, History; Settings gear with back arrow; "+ Add" on Home only; Shahid's real data on Home; "Money" tab renamed "Budget"). Audit: looks good. Not yet seen on a phone.
- 28 Nov: task 014 accepted (engine: How often Yearly always plans a bill as yearly, even with another saved kind; test failed first, plan 24/24, balance 10/10, next 10/10, typecheck clean). Audit: looks good. The API half waits for the Bills dev task.
- 28 Nov: task 015 accepted (HeroUI Native 1.1.1 + Uniwind in apps/mobile, Spendura colours and Inter in global.css for light and dark, HeroUI section on Style check: Button, Chip, Card, Skeleton; bottom sheet skipped by Shahid, needs true-sheet). Audit: looks good with quick fixes, applied. Not yet seen on a phone.
- 28 Nov: task 016 phone check (Shahid, Expo Go): first run red screen "Invalid color value: invalid", fixed in global.css (HeroUI Button press colours). After the fix Home opens. Number centred: yes. Chip centred: no (sits left, HeroUI align-self). Wording, padding, colours: Shahid wants changes, see PLAN section 6 "Home phone check after task 016".
- 28 Nov: task 016 rounds 2 to 12 on Shahid's phone feedback: Home layout with icons, Berry plum colours (light and dark), raised "+" tab, Short banner 16 from the card, 32 above the card, top padding insets.top + 12. Shahid: Home "all looks good now" before the "+" change. "+" tab not yet seen on a phone.
- 29 Nov: task 016 accepted (Home redesign in HeroUI: centred number and chip, count-up, Paid and Set aside and What I did as icon boxes, In your account balance, Berry plum colours, raised "+" tab, red screen fix in global.css). Audit: looks good with quick fixes, applied. "+" tab and last spacing not yet seen on a phone.
- 29 Nov: task 017 phone check (Shahid, Expo Go Android): tapping "Open sheet" on Style check does nothing. No sheet appears. Cause not known yet; Metro log and red screen status asked for. Task 017 not accepted. Retried after `npx expo start -c` and reload: still does not open. Debug log showed gorhom stuck in DISMISSING because Sheet called dismiss() before the first open; fixed with a shown guard, phone check again pending.
- 29 Nov: task 017 phone check after the fix (Shahid, Expo Go Android): sheet opens, all 5 close ways work (Done, X, scrim tap, swipe down, Android back). Light and dark both work (Shahid, 29 Nov). Home and tabs not reported.
- 29 Nov: task 017 accepted (@gorhom/bottom-sheet 5.2.14, Spendura Sheet component, Open sheet demo on Style check; dismiss-before-open bug found from gorhom logs and fixed). Audit: looks good with quick fixes, applied. Home and tabs with the sheet build not reported.
- 29 Nov: task 018 accepted (engine check on Shahid's 28 Nov data: with floor 0 the engine matches Home's 1,324 / 224 / short 151; with default floor 3,000 it gives 1,500 a day and cuts Savings; 6,800 is "okay" not "tight"; 6 decisions for Shahid in docs/reports/018-engine-check-shahid-data.md). Audit: looks good.
- 29 Nov: Shipped tasks 001 to 018 (local commit; push and PR commands given to Shahid). /ship renamed /release.
- 29 Nov: task 019 accepted (engine format.ts: formatPaise shows paise only when not .00, floorToRupees rounds down and gives 0 for negative; tests first, format 17/17, dates 11/11, typecheck clean). Audit: looks good.
- 29 Nov: task 020 accepted (engine money in whole paise: defaults 200000 and 300000 paise, sentences via formatPaise, fixtures and 5 old test files moved, tests first; 79 engine tests pass, typecheck clean). Audit: looks good. Old web app now shows amounts 100x off (accepted).
- 30 Nov: task 021 accepted (investigation: every web app feature, route, action, service, table and rule mapped to apps/mobile, apps/api, packages or drop; 12 gaps; delete-src checklist; found INTEGER paise cap, decided ₹1 crore cap). Audit: looks good.
- 30 Nov: task 022 accepted (engine and its 7 test files moved to packages/engine with git mv, test copy of sample rows with no Prisma, @spendura/engine package.json, tsconfig alias keeps the web app compiling; plan 27/27, typecheck clean). Audit: looks good.
- 30 Nov: task 023 accepted (old web app deleted: src/ 53 files, create-demo.ts, Next.js config and 10 deps; prisma/ and packages/ untouched; typecheck clean). Audit: looks good with quick fixes, applied (SESSION_SECRET line in CLAUDE.md).
- 30 Nov: task 024 accepted (engine rules: no spending floor, tight = safe to spend below half a normal day, payday moves to the working day before, "Emergency money" wording; failing tests first; 7 files, 86 engine tests pass, typecheck clean). Audit: looks good with quick fixes, applied (CLAUDE.md test count, PROJECT_STATE floor line). Arjun's sample month now shows ₹0 and tight (expected).
- 30 Nov: task 025 accepted (engine: late-salary hold takes this cycle's goal money after spending money and Emergency money, `lateSalaryKeepGoals` input for "Keep goal money", partial-hold test; failing tests first; 7 files, 89 engine tests pass, typecheck clean). Audit: looks good with quick fixes, applied (CLAUDE.md test count). Next plan still names the held goal money "spending money" (audit finding 2, next task).
- 2 Dec: phone check (Shahid, Expo Go, `cd apps/mobile && npx expo start -c`): Home with the Claude subscription ₹2,399 added to Paid "looks good". Started from apps/mobile; running from the main folder fails (no `expo` there).
- 2 Dec: task 026 accepted (engine: next plan names held goal money, e.g. "Laptop goal money", not "spending money"; amounts unchanged; failing tests first; 7 files, 91 engine tests pass, typecheck clean). Audit: looks good.
- 2 Dec: task 027 phone check, first try: Android red screen "Unable to resolve \"@spendura/engine\" from src\lib\money.ts". A fresh `npx expo start -c` started by Claude (port 8099, same code) bundled Android with the engine (2,743 modules, HTTP 200). Likely cause: the Metro on 8081 was started before metro.config.js changed (INFERRED). Waiting on a retry after a full restart.
- 3 Dec: task 027 phone check, retry after a full Metro restart: app runs, Home shows engine numbers (Shahid: "im liking the app more and more"). Shahid found Airtel shown as ₹351, not ₹350.90; fixed in shahidData.ts (35090), mobile tsc clean. Airtel fix not yet seen on the phone.
- 3 Dec: Home balance set to ₹12,312 as of 3 Dec (Bike EMI cut the night of 2 Dec, Shahid confirmed). Ideas added to PLAN section 6: due-day "Paid it?" check, tap a Set aside row for a sheet, edit bill / Emergency money / goal money from Set aside. Not planned as a task yet.
- 3 Dec: paid flow decided in PLAN section 6 (Paid already / Edit bill / Close; usual or different amount with "✓ Save ₹X"; Undo strip; tap a Paid row to change amount or mark not paid). One task after the 027 audit; needs saved data first.
- 3 Dec: task 027 accepted (apps/mobile imports @spendura/engine; Home gets every number from the engine with today's India date, paise on screen, preview buttons removed; Style check "Engine check" card; mobile tsc clean). Audit: looks good; finding 1 (Short case shows the set-aside part, not the full bill) is the next task. Shahid, 3 Dec: "watch dekh liya maine", taken as Airtel ₹350.90 and the ₹12,312 balance seen on the phone (INFERRED from his words).
- 3 Dec: task 028 accepted (Short case: Set aside rows and kept line show a bill's full amount, engine `target`, so Airtel ₹350.90 not ₹200; Engine check card shows kept line and rows from homeFromEngine; mobile tsc clean; engine untouched). Audit: looks good with quick fixes, applied (PLAN.md order line marked Decided). Phone check of the ₹200 row not done yet.
- 6 Dec: task 029 accepted (engine: monthly saving goal "₹X a month" with no target or deadline, set aside every cycle after dated goals, sentence "(₹X a month)", goalStatus `kind`; failing tests first; 98 engine tests pass, typecheck clean). Audit: looks good. No test yet for a monthly goal in the late-salary hold.
- 7 Dec: task 030 accepted (engine: when Tight, `Plan.goalSuggestion` suggests putting less into goals, Savings first then dated goals, to bring safe to spend back to half a normal day; rounded up to whole rupees; last-month dated goal gets the "short on [date]" warning; no bucket changes; monthly goal late-hold test added; failing tests first; 105 engine tests, typecheck clean). Audit: looks good.
- 7 Dec: task 031 accepted (engine: `goalCuts` profile input applies the user's Yes for this cycle only, money moves from the goal to spending money with an "as you chose" sentence, next month a dated goal spreads the gap; failing tests first; 113 engine tests, typecheck clean). Audit: looks good with quick fixes, applied (Next step order).
- 7 Dec: task 032 accepted (engine: when the late hold and a Yes together empty a goal, two "cut" decisions, one to the hold and one to spending money, each with its own short sentence; failing test first; 114 engine tests, typecheck clean). Audit: looks good.
- 7 Dec: task 033 accepted (engine: `Plan.goalTooBig` message when goals need more than the salary leaves after bills and Emergency money; one message for several goals; ₹0 left shown, no minus; message only, no bucket changes; failing tests first; 120 engine tests, typecheck clean). Audit: looks good. Several-goals order (Laptop first) and the monthly goal "move its date" text are fixed in 3b and 3c.
- 7 Dec: task 034 accepted (engine: optional goal `priority`, 1 is the top; the user's order rules goal listing, funding, salary-short cuts, late hold, tight suggestion and goalTooBig, bottom goal gives first; unset keeps today's order; bad value ignored with a warning; failing tests first; 127 engine tests, typecheck clean). Audit: looks good. Goals now come out in the user's order, so the app must use the engine's order.
- 7 Dec: task 035 accepted (engine: "goal too big" gives each goal its own `text` line, dated "lower it or move its date", monthly "lower it or pause it this month", in the user's goal order; single monthly goal "Lower the goal or pause it this month."; failing tests first; full suite 129/129 run with Shahid's OK, typecheck clean). Audit: looks good.
- 7 Dec: task 036 accepted (engine: `goalPauses` input pauses a monthly goal for one cycle; money stays in spending money; goal drops out of "goal too big"; one "cut" decision "Paused your Savings goal this month..."; goalStatus "paused this month"; comes back next cycle; failing tests first; 134 engine tests, typecheck clean). Audit: looks good with quick fixes, applied (6 Dec to 7 Dec in PLAN and the task file). Audit Watch resolved by Shahid (7 Dec, option A): the pause message names the money that really moves (₹3,000, not ₹5,000), and the Custom split adds up to that amount; both built in task 037.
- 7 Dec: task 038 accepted (engine: "goal too big" `left` uses the plan's real set-aside this payday, from all money the plan has, so the message matches the goal bucket, e.g. ₹2,200 not ₹3,000; normalDay keeps the yearly share; failing tests first; 138 engine tests, typecheck clean). Audit: looks good with quick fixes, applied (task 037 test a now uses salary ₹41,200 so Savings really has ₹3,000).

- 7 Dec: task 037 accepted (engine: a pause frees only the money the goal really had, e.g. ₹3,000 not ₹5,000, and the sentence says that amount; optional Custom `split` must add up exactly, bad split keeps the pause with a warning; spending line full, goal lines short; failing tests first; 143 engine tests, typecheck clean). Audit: looks good. Late hold still runs before the pause until task 039.
- 7 Dec: task 039 accepted (engine: a paused goal frees its money before the late hold, so the hold never takes from it or names it; the pause line says how much went to bills, e.g. "Savings is paused. Its ₹5,000 went to bills due 10 Nov because your salary is late.", and any rest "stays in spending money"; failing tests first; 148 engine tests, typecheck clean). Audit: looks good. No test yet for two paused goals with a late salary.
- 8 Dec: Shipped tasks 019 to 039 (local commit; push and PR commands given to Shahid).
## Next step
1. Task 040 approved (8 Dec), next to run: docs/tasks/040-pause-to-short-goals.md (engine: pause choice "to goals that are short, then spending money", 3d part 3; failing tests first). Its 3 suggestions are decided (PLAN section 6 "To goals that are short, decided"). Later test logged: two goals paused together, with and without a late salary. Then 3e Move date and date passed, 3f goal reached and day before, then saved data task, then screens, then paid flow. Phone check of task 028 (₹200 row) still to do.
2. After the engine work: engine runs in the app, Salary late and Unpaid leave calendar sheets (PLAN called these 018 and 019; they get later numbers), then 014 API half with the Bills dev task.
3. Later, before Development: paise tasks (engine to whole paise with tests first, display rules), leftover money wireframes.
4. Then design steps 5 and 6 (high-fi Home and Onboarding, clickable prototype) built in that app, with the one motion moment (Reanimated/Moti, no 3D).

## Open items for Shahid
- [x] App in his own words (20 Nov): "Spendura tells salaried people in India how much they can safely spend today until their next salary. It plans rent, EMIs, bills and goals first, and explains every decision in plain words. I built it because my own salary used to run out before the month ended."
- [ ] Hours per week: [X]
- [x] iPhone or Mac for iOS testing: no, Android only (29 Nov)
- [ ] Domain check and buy (spendura.app / .in)
