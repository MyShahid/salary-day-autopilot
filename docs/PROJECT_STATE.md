# PROJECT_STATE: Spendura

Last updated: 28 Nov 2026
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
- 20 Nov 2026: work moves into Claude CLI. Loop: /next, /do, /audit (fresh subagent), /ship. Reports live in docs/, not pasted into chat. All output in short English. Chat Claude only for phase gates and "do not push" audits.
- 26 Nov 2026: target is salaried people only (side income yes, no gig worker mode). Money becomes exact to the paisa (whole paise Int) before Development. Full list of 26 Nov product decisions: docs/PLAN.md section 6.
- 26 Nov 2026: every idea or decision from chat goes into docs/PLAN.md the same turn (rule in CLAUDE.md Workflow).

## Known fixes needed (from planning, READ unless marked)
- Cookie auth will not work for mobile.
- Writes go through Server Actions.
- Sign-up fills the account with fake sample data.
- Holidays hardcoded. Buffer and spending floor fixed values.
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

## Next step
1. Task 015 approved (28 Nov): docs/tasks/015-heroui-native-setup.md (HeroUI Native kit with the Spendura theme, shown on Style check, proven in Expo Go). Kit picked by Claude on Shahid's request, 28 Nov.
2. Then 016 Home redesign in HeroUI (docs/tasks/016-home-redesign-centre-wording.md, proposed, re-check after 015), 017 engine runs in the app, 018 Salary late and Unpaid leave calendar sheets. See PLAN section 6 "28 Nov Home feedback".
3. Later, before Development: paise tasks (engine to whole paise with tests first, display rules), leftover money wireframes.
4. Then design steps 5 and 6 (high-fi Home and Onboarding, clickable prototype) built in that app, with the one motion moment (Reanimated/Moti, no 3D).

## Open items for Shahid
- [x] App in his own words (20 Nov): "Spendura tells salaried people in India how much they can safely spend today until their next salary. It plans rent, EMIs, bills and goals first, and explains every decision in plain words. I built it because my own salary used to run out before the month ended."
- [ ] Hours per week: [X]
- [ ] iPhone or Mac for iOS testing: [yes / no]
- [ ] Domain check and buy (spendura.app / .in)
