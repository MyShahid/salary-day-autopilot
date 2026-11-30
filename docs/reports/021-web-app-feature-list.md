# 021: Web app feature list: every feature and connection, and where it goes

## Summary
Every one of the 68 src/ files, the 7 prisma/ files and scripts/create-demo.ts is mapped to apps/mobile, apps/api, packages/engine, packages/shared or "drop". Nothing in the web app is lost if the delete checklist below is followed.
Biggest finds: DB money columns are Postgres INTEGER, so in paise they cap at ₹2,14,74,836.47, below the web app's ₹10 crore limit; the API has no GET routes for bills, incomes, goals, profile or events; a bill or income rename also renames its past payments (a rule the API must keep).
Read only. No code changed.

## Step 0 result
- Branch `task/001-fill-claude-md` (not main). READ (git branch)
- `git fetch origin` ran; origin/main top is `359d54c Merge branch 'task/001-fill-claude-md'`. READ
- Uncommitted before this task: `docs/PROJECT_STATE.md` (Next step line from /next 021) and the task file (from /next). `apps/mobile/src/uniwind-types.d.ts` shows as modified, but `git diff --numstat` prints nothing: line endings only, no content change. Not from this task, not touched. READ
- No earlier commits touch the report (new file). READ

## Files changed
- docs/reports/021-web-app-feature-list.md (new, this report)
- docs/tasks/021-web-app-feature-list.md (Status line only)

## How to read the tables
Destinations: **api** = apps/api, **shared** = packages/shared, **engine** = packages/engine, **mobile** = apps/mobile, **web** = apps/web (landing, privacy, delete-account only), **drop** = not carried over (reason given).
Mobile screens today (READ, ls): tabs `index` (Home), `plan`, `budget`, `history`, `add`; `settings.tsx`; `style-check.tsx`. Wireframe names are from docs/design/wireframes.md headings. READ

## Table A: features a user sees

| # | Feature | Web app (file:line) | Goes to (mobile screen, wireframe) | Notes | Tag |
|---|---|---|---|---|---|
| A1 | Sign up (name, email, password) | components/AuthForm.tsx:28, actions/auth.ts:18 | Clerk sign-up screen before Onboarding step 1 (wireframes.md:32) | Clerk owns password rules. Name moves to Onboarding or Settings | READ |
| A2 | Log in | AuthForm.tsx, actions/auth.ts:63 | Clerk log-in screen (wireframes.md:32) | Email + Google (PLAN section 6 line 76) | READ |
| A3 | Log out | nav/TopNav.tsx:27, actions/auth.ts:99 | Settings [Log out] (wireframes.md:713) | Clerk signOut on device | READ |
| A4 | Sample data on sign-up + "We filled in sample numbers" banner | actions/auth.ts:36-46, settings/page.tsx:183-187 | drop | Replaced by Onboarding; "No sample data is shown to the user" (wireframes.md:60) | READ |
| A5 | Greeting "Hi Arjun, you're okay this month" | page.tsx:26-32,61 | Home, not drawn | Home wireframe has no greeting line. See Missing M1 | READ |
| A6 | Status banner okay / tight / short with colours | page.tsx:16-20,60 | Home (StatusChip exists in mobile) | Short banner text in wireframes.md Home notes | READ |
| A7 | Safe to spend today (big number) | page.tsx:62-63 | Home "SAFE TO SPEND TODAY" | Big number = floorToRupees (task 019) | READ |
| A8 | "until salary on 1 Dec" | page.tsx:64 | Home days line "18 days to salary (1 Dec)" | | READ |
| A9 | Next action sentence (plan.nextAction) | page.tsx:65 | Home, not drawn as its own line | See Missing M2 | READ |
| A10 | Shortfall warnings in red | page.tsx:50-52,70-74 | Home short banner | Web splits warnings by matching text ("more than your spare money", " short before payday"). Do not copy that; see Found F3 | READ |
| A11 | Expected income not counted (amber lines) | page.tsx:75-79 | Incomes notes say engine skips unsure income (wireframes.md:552); not drawn on Home | See Missing M3 | READ |
| A12 | Other engine warnings (grey) | page.tsx:80-84 | Home, not drawn | Input-cleaning warnings from validate.ts. See Missing M3 | READ |
| A13 | "+ Log something" button + modal (type, bill, income, amount, date, note) | home/LogEventForm.tsx:12-163 | "+" tab / Quick add sheet (wireframes.md:378) | 5 types: Salary arrived, Card spend, Unexpected expense, Money received, Bill paid (events.ts:6-12) | READ |
| A14 | "Other (bonus etc.)" income choice | LogEventForm.tsx:117, events.ts:15 | Quick add Extra income | Stored note "Other income" when no note (plan-service.ts:139-141) | READ |
| A15 | After a log: toast lists the decisions that changed, and they glow in the list | actions/events.ts:15-29, plan/DecisionList.tsx:23-39, toast/ToastProvider.tsx:59-67 | Quick add result, Home "WHAT I DID AND WHY" | API POST /events does not return these. See Missing M4 | READ |
| A16 | Upcoming bills: name, due date, "Was due" if overdue, amount, "Money set aside ✓" / "Not covered ✗" | page.tsx:90-125 | Home "SET ASIDE, LEFT AFTER BILLS" + Bills screen | Overdue and Not covered states not drawn. See Missing M5 | READ |
| A17 | Empty bills: "You haven't added any bills yet. Add them in My details." | page.tsx:93-100 | Bills empty state | | READ |
| A18 | Goals status line (on track or not) | page.tsx:127-138 | Home "Goal: Trip" row + Goals screen (wireframes.md:559) | | READ |
| A19 | Recent entries (10 newest) with Undo | page.tsx:140-150, home/RecentEntries.tsx | History tab, Entry history (wireframes.md:634) | Mobile adds confirm popup + Undo bar. Survey risk 1 (salary undo) still open | READ |
| A20 | "How I planned your money" decision list, newest first, icons ✓ ✂ ⚠ | page.tsx:152-156, DecisionList.tsx:13-21,45-106 | Home "WHAT I DID AND WHY" [See all] | Icon per DecisionKind not drawn; wireframe uses bullets | READ |
| A21 | Bold ₹ amounts in sentences | plan/BoldRupees.tsx:3 | Home and Plan decision lines | Regex `₹[\d,]+` misses ".82" paise. See Found F4 | READ |
| A22 | Next salary card: date, expected salary, Late note, leave cut line, warnings, "Where it goes", Still short, per day, goal status, "What I'll do and why" | home/NextSalaryCard.tsx:6-70 | Plan tab, Next salary plan (wireframes.md:596) | Wireframe has no warnings or goal status rows. See Missing M6 | READ |
| A23 | Next salary error text when it can't be worked out | page.tsx:158-162 | Plan tab error state | Not drawn | READ |
| A24 | My details: name + "Logged in as email" | settings/page.tsx:189-207 | Settings YOU "Name" | Email line not drawn. See Missing M7 | READ |
| A25 | Balance "Money in your account right now", saved "as of" date | settings/page.tsx:209-229 | Settings "Bank balance now", Onboarding step 2 | Saving stamps balanceAsOf = now (rule C17) | READ |
| A26 | Salary amount + pay day | settings/page.tsx:231-238 | Settings, Onboarding | | READ |
| A27 | Next salary: unpaid leave days + late date | settings/page.tsx:240-275 | Home [Salary late?] and [Unpaid leave?] sheets (wireframes.md:764,796) | Mobile wants leave dates, not a count (PLAN section 8 DB list) | READ |
| A28 | Bills list: add, edit, delete, monthly / yearly + month, "changes each month" | settings/page.tsx:101-114,277-310, settings/BillFrequencyFields.tsx | Budget tab, Bills (wireframes.md:456), Onboarding steps 3-4 | Mobile adds type picker, 28-day, EMIs left (PLAN section 8) | READ |
| A29 | Incomes list: add, edit, delete, monthly / yearly / one-off, "Reliable" | settings/page.tsx:116-135,312-343 | Budget tab, Incomes (wireframes.md:513) | "Reliable" becomes "Sure to come?" | READ |
| A30 | Goals list: add, edit, delete, target, saved, deadline | settings/page.tsx:137-157,345-374 | Budget tab, Goals (wireframes.md:559) | Expired goals can't be edited (survey risk 17) | READ |
| A31 | Delete confirm "Are you sure you want to delete X?" | settings/DeleteForm.tsx:35 | Bills / Incomes / Goals delete popup | | READ |
| A32 | Show first 4 items, "Show N more" | settings/ShowMore.tsx | drop | Native lists scroll. INFERRED not needed | INFERRED |
| A33 | Toasts (success auto-close 5 s, errors stay, max 3) | toast/ToastProvider.tsx | mobile toast (HeroUI has toast, PLAN line 144) | | READ |
| A34 | "Saved ✓" after a form save, button disabled while saving | settings/ActionForm.tsx | Settings and Budget forms | Double-tap guard must stay | READ |
| A35 | Loading skeletons for Home and Settings | app/loading.tsx, settings/loading.tsx | HeroUI Skeleton (task 015, PLAN section 9 motion) | | READ |
| A36 | Top nav: app name, Home, My details, user name, Log out | nav/TopNav.tsx, nav/NavLinks.tsx | 4-tab bar + Settings gear (task 013) | | READ |
| A37 | Card block with small heading | ui/Card.tsx | mobile HeroUI Card | | READ |
| A38 | Page title "Salary Day Autopilot", theme colour | app/layout.tsx:6-15 | drop (web landing in apps/web gets its own) | | READ |
| A39 | Page background, toast timer animation, reduced motion | app/globals.css | drop; reduced motion rule already in PLAN section 9 | | READ |

## Table B: connections and backend pieces

### B1. API routes (18 handlers in 14 files)
| Item | File | Destination | Reason | Tag |
|---|---|---|---|---|
| GET /api/me | api/me/route.ts:6 | api | Returns id, email, name. Clerk gives email; keep for name | READ |
| PATCH /api/me (name) | api/me/route.ts:13 | api | | READ |
| GET /api/plan | api/plan/route.ts:5 | api | Returns only `plan`, not today, recent entries, bill and income names. Mobile Home needs the HomeData shape. See M8 | READ |
| GET /api/plan/next | api/plan/next/route.ts:5 | api | Builds the whole plan again to get `next` | READ |
| POST /api/events | api/events/route.ts:5 | api | Parses JSON itself, not readJson (survey risk 12). No "changed decisions" in reply (M4) | READ |
| DELETE /api/events/[id] | api/events/[id]/route.ts:5 | api | Undo | READ |
| POST /api/bills | api/bills/route.ts:4 | api | | READ |
| PATCH /api/bills/[id] | api/bills/[id]/route.ts:6 | api | | READ |
| DELETE /api/bills/[id] | api/bills/[id]/route.ts:12 | api | | READ |
| POST /api/incomes | api/incomes/route.ts:4 | api | | READ |
| PATCH /api/incomes/[id] | api/incomes/[id]/route.ts:6 | api | | READ |
| DELETE /api/incomes/[id] | api/incomes/[id]/route.ts:12 | api | | READ |
| POST /api/goals | api/goals/route.ts:4 | api | | READ |
| PATCH /api/goals/[id] | api/goals/[id]/route.ts:6 | api | | READ |
| DELETE /api/goals/[id] | api/goals/[id]/route.ts:12 | api | | READ |
| PATCH /api/profile (salary, pay day) | api/profile/route.ts:4 | api | | READ |
| PUT /api/profile/balance | api/profile/balance/route.ts:4 | api | | READ |
| PATCH /api/profile/next-salary | api/profile/next-salary/route.ts:4 | api | | READ |

### B2. Server Actions (13, in 3 files)
| Item | File:line | Destination | Reason | Tag |
|---|---|---|---|---|
| signup | actions/auth.ts:18 | drop | Clerk. Sample data part dropped (A4). The "create Profile for new user" part must move to api (M9) | READ |
| login | actions/auth.ts:63 | drop | Clerk | READ |
| logout | actions/auth.ts:99 | drop | Clerk on device | READ |
| logEventAction | actions/events.ts:15 | drop, logic to api | Its "decisions before vs after" diff is not in POST /events; move it into the API reply (M4) | READ |
| undoEventAction | actions/events.ts:31 | drop | Twin: DELETE /api/events/[id] | READ |
| saveProfileAction | actions/settings.ts:38 | drop | Twin: PATCH /api/profile | READ |
| saveNameAction | actions/settings.ts:42 | drop | Twin: PATCH /api/me | READ |
| saveNextSalaryAction | actions/settings.ts:46 | drop | Twin: PATCH /api/profile/next-salary | READ |
| saveBalanceAction | actions/settings.ts:50 | drop | Twin: PUT /api/profile/balance | READ |
| saveBillAction | actions/settings.ts:54 | drop | Twins: POST /api/bills, PATCH /api/bills/[id] | READ |
| saveIncomeAction | actions/settings.ts:59 | drop | Twins: POST /api/incomes, PATCH /api/incomes/[id] | READ |
| saveGoalAction | actions/settings.ts:64 | drop | Twins: POST /api/goals, PATCH /api/goals/[id] | READ |
| deleteItemAction | actions/settings.ts:69 | drop | Twins: DELETE on bills / incomes / goals [id] | READ |
| (helpers field, fields, done) | actions/*.ts | drop | FormData and revalidatePath are Next only | READ |

### B3. Service functions
| Item | File:line | Destination | Reason | Tag |
|---|---|---|---|---|
| todayInIndia | plan-service.ts:16 | shared (or engine) | Used by plan and settings services and settings page (CLAUDE.md gotcha) | READ |
| loadPlanInput (5 parallel queries, events last 400 days) | plan-service.ts:40-53 | api | Core DB to engine link | READ |
| getDecisionSentences | plan-service.ts:59 | api | Used for the "what changed" diff | READ |
| getPlanForUser (HomeData) | plan-service.ts:71-105 | api | Shape for Home: plan, today, 10 recent events, bill names, income names, next, nextError | READ |
| addEvent (bill / income name match, salary clears leave and late date) | plan-service.ts:107-166 | api | Rules C12-C15 | READ |
| deleteEvent | plan-service.ts:169-184 | api | deleteMany {id, userId} | READ |
| asUser wrapper | settings-service.ts:24-33 | api | Becomes Clerk auth middleware + error wrapper | READ |
| getSettingsData | settings-service.ts:42-53 | api, new GET route | Only used by the web page; no API route today (M8) | READ |
| updateProfile (upsert) | settings-service.ts:57-68 | api | | READ |
| updateName | settings-service.ts:70-77 | api | | READ |
| updateNextSalary (upsert) | settings-service.ts:80-95 | api | | READ |
| updateBalance (stamps balanceAsOf) | settings-service.ts:98-110 | api | | READ |
| nameTaken (case-insensitive) | settings-service.ts:114-118 | api | Check-then-create can race (survey risk 4) | READ |
| createBill (priority = last + 1) | settings-service.ts:120-135 | api | | READ |
| updateBill (also renames bill_paid events) | settings-service.ts:137-158 | api | Rule C19 | READ |
| deleteBill | settings-service.ts:160-168 | api | Past payments become unmatched expenses (survey risk 3) | READ |
| createIncome / updateIncome (renames income_received events) / deleteIncome | settings-service.ts:172-214 | api | Rule C19 | READ |
| goalData, createGoal, updateGoal (ownership before validation), deleteGoal | settings-service.ts:218-254 | api | Rule C21 | READ |

### B4. lib and auth files
| Item | File | Destination | Reason | Tag |
|---|---|---|---|---|
| zod schemas | lib/validation.ts | shared | Pure zod, imports engine dates/format and lib/events. Money fields are rupees (C1-C3) | READ |
| EVENT_TYPES, EVENT_LABELS, OTHER_INCOME, MAX_EVENT_AMOUNT | lib/events.ts | shared | Labels are web words; mobile uses wireframe words (Expense, Card spend, Extra income...) | READ |
| ServiceResult, unauthorized, fail | lib/service-result.ts | shared | | READ |
| jsonError, notFound, readJson, badJson, toResponse | lib/http.ts | api (rewrite) | NextResponse. readJson treats arrays as objects (survey risk 13) | READ |
| Prisma client singleton | lib/prisma.ts | api (rewrite) | Hot-reload pattern is Next only | READ |
| buildSampleData, NEW_SIGNUP_BALANCE | lib/sample-data.ts | engine tests only (copy), else drop | Engine fixtures.ts imports it (CLAUDE.md gotcha); move a plain copy into the engine test folder before src/ goes | READ |
| formatDayDate ("Mon, 9 Nov") | lib/format-ui.ts | shared | Overlaps engine formatDate | READ |
| getCurrentUser (React cache) | lib/auth/current-user.ts | drop, replaced by Clerk userId in api | | READ |
| hashPassword, verifyPassword, needsRehash, DUMMY_HASH | lib/auth/password.ts | drop | Clerk | READ |
| createSession, getSessionUserId, deleteSession (cookie) | lib/auth/session.ts | drop | Bearer token (PLAN section 8) | READ |
| SESSION_COOKIE, createSessionToken, verifySessionToken (jose) | lib/auth/session-token.ts | drop | Clerk | READ |
| middleware (401 for /api, redirect to /login) | src/middleware.ts | api auth middleware (rewrite) | Every route needs it; today services also check | READ |

### B5. Engine (15 files)
| Item | File | Destination | Tag |
|---|---|---|---|
| dates, format, index, invariant, next, plan, types, validate | src/lib/engine/*.ts (8) | engine, index.ts as entry | READ |
| balance, dates, format, late, next, plan tests + fixtures | src/lib/engine/__tests__/*.ts (7) | engine | READ |
| Test counts | plan 25 + one it.each with 2 cases (plan.test.ts:234), format 17, dates 11, balance 10, next 10, late 4 = 79, same as the task 020 audit | READ |

Engine note: needs `Intl.DateTimeFormat` with timeZone (dates.ts:115) and `Array.prototype.at` (plan.ts:388). READ

### B6. Pages, components, styles (24 files)
All drop, rebuilt in React Native (survey section 7): app/page.tsx, layout.tsx, loading.tsx, globals.css, login/page.tsx, signup/page.tsx, settings/page.tsx, settings/loading.tsx, AuthForm.tsx, home/LogEventForm.tsx, home/NextSalaryCard.tsx, home/RecentEntries.tsx, nav/NavLinks.tsx, nav/TopNav.tsx, plan/BoldRupees.tsx, plan/DecisionList.tsx, settings/ActionForm.tsx, settings/BillFrequencyFields.tsx, settings/DeleteForm.tsx, settings/ShowMore.tsx, toast/ToastProvider.tsx, ui/Card.tsx. What each one shows is kept in Table A. READ

### B7. Database, migrations, env, scripts
| Item | File | Destination | Reason | Tag |
|---|---|---|---|---|
| Prisma schema: User, Profile, Bill, Income, Goal, Event, 3 enums | prisma/schema.prisma | api | Keep (PLAN decision). User.passwordHash needs a Clerk id change; money columns rupees (C1) | READ |
| init migration (3 enums, 6 tables, email unique, userId indexes, cascade FKs) | migrations/20261031075122_init | api | All money columns INTEGER (lines 23,25,35,50,63,64,75) | READ |
| balance_as_of (Profile.balanceAsOf) | migrations/20261031083212_balance_as_of | api | | READ |
| next_salary (nextSalaryDate, unpaidLeaveDays) | migrations/20261031085047_next_salary | api | | READ |
| user_name (User.name) | migrations/20261031091601_user_name | api | | READ |
| migration_lock.toml (postgresql) | prisma/migrations/migration_lock.toml | api | | READ |
| DATABASE_URL | schema.prisma:11 | api env | | READ |
| SESSION_SECRET (min 32) | session-token.ts:8-10 | drop | Clerk keys replace it | READ |
| NODE_ENV | session.ts:14, prisma.ts:8 | api env | | READ |
| create-demo.ts (arjun@demo.com, password in repo, ₹20,000) | scripts/create-demo.ts | api (rewrite for Clerk) | Store reviewers need a demo login (PLAN section 13). Password in repo (survey risk 11) | READ |
| package.json scripts dev/build/start/db:*/demo:create | package.json | api / mobile | Not in src/, but delete task must update them | READ |

## Table C: rules and limits that must survive

| # | Rule or limit | File:line | Rupees? | Tag |
|---|---|---|---|---|
| C1 | All money columns Int (Postgres INTEGER, max 2,147,483,647) | schema.prisma:1, init migration | yes. In paise the max is ₹2,14,74,836.47 | READ |
| C2 | rupeesField: accepts "12,000", "₹12000"; rejects negative, non-number, decimals ("must be whole rupees, without paise") | validation.ts:48-64 | yes, must change to paise | READ |
| C3 | MAX_EVENT_AMOUNT = 100,000,000 (₹10 crore), used for every money field | events.ts:18, validation.ts:61 | yes. ₹10 crore in paise (10^10) does not fit C1. See F1 | READ |
| C4 | Person name 1-50 chars | validation.ts:16-20 | no | READ |
| C5 | Item name (bill, income, goal) 1-60 chars | validation.ts:88-92 | no | READ |
| C6 | Email max 254, lowercased | validation.ts:8-14 | no (Clerk) | READ |
| C7 | Password 8 chars to 72 bytes | validation.ts:6,24-40 | no (drop, Clerk) | READ |
| C8 | Pay day, due day, expected day 1-31; due month 1-12 for yearly; unpaid leave 0-31 | validation.ts:96,103,123,130,141 | no | READ |
| C9 | Late salary date: today to today + 62 days; blank = on time | validation.ts:100-113 | no | READ |
| C10 | Goal deadline: today to today + 50 years | validation.ts:146-159 | no | READ |
| C11 | Event date: today - 366 days to today; note max 200; bill/income name max 100 | validation.ts:176-190 | no | READ |
| C12 | Item id and event id 1-64 chars | validation.ts:161-165,192-196 | no | READ |
| C13 | bill_paid must name an existing bill (case-insensitive); stored note = the bill's saved spelling | plan-service.ts:124-131 | no | READ |
| C14 | income_received with a named income stores the income's spelling; "Other" stores the note or "Other income" | plan-service.ts:132-141 | no | READ |
| C15 | salary_received clears unpaidLeaveDays and nextSalaryDate in the same transaction | plan-service.ts:153-159 | no | READ |
| C16 | Events loaded for the plan: last 400 days, ordered by date then createdAt | plan-service.ts:19,47-50 | no | READ |
| C17 | Saving the balance sets balanceAsOf = now | settings-service.ts:97-107 | no | READ |
| C18 | Bill and income names unique per user, case-insensitive (app check, no DB constraint) | settings-service.ts:114-126,145-147,176-178,192-194 | no | READ |
| C19 | Renaming a bill or income renames its past bill_paid / income_received events in one transaction | settings-service.ts:148-155,195-201 | no | READ |
| C20 | New bill priority = highest + 1 | settings-service.ts:127-130 | no | READ |
| C21 | Update and delete use {id, userId}; another user's id gives 404, never 403; goal update checks ownership before input errors | settings-service.ts:149,164,210,237-241; plan-service.ts:177; http.ts:10-11 | no | READ |
| C22 | Profile upsert defaults when missing: salary 0, payDay 1, balance 0 | settings-service.ts:64,91,106 | yes (0 is 0) | READ |
| C23 | Every query scoped by userId; userId only from the session | plan-service.ts:11-12, settings-service.ts:18-19, current-user.ts:8-9 | no | READ |
| C24 | Plain error words ("We couldn't find that.", "You need to log in first.", first zod issue as a sentence) | service-result.ts:6, http.ts, validation.ts:199-201 | no | READ |
| C25 | Errors logged with console.error, user sees a plain message | plan-service.ts:102,163,181; settings-service.ts:30 | no. PLAN section 12: no personal data in logs | READ |
| C26 | Engine defaults: buffer 200000, floor 300000 (paise); holidays DEFAULT_HOLIDAYS; nothing per user passed today | validate.ts:8-9; plan-service.ts:40-53 (no settings) | paise | READ |
| C27 | NEW_SIGNUP_BALANCE 26000, demo balance 20000 | sample-data.ts:12, create-demo.ts:13 | yes | READ |
| C28 | Toast: success closes after 5 s, errors stay, max 3 | ToastProvider.tsx:15,97 | no | READ |
| C29 | Decision glow 4 s after a log | DecisionList.tsx:25 | no | READ |
| C30 | Recent entries: 10 newest by createdAt | plan-service.ts:84-87 | no | READ |

## Missing in the mobile plan
Things the web app has that no wireframe or PLAN line covers yet. Each is a question for a later design or dev task, not a decision.
- M1. Greeting with the user's name on Home ("Hi Arjun, ..."). Settings has Name, but no screen uses it. READ (wireframes.md Home has no greeting)
- M2. `plan.nextAction` sentence (the white box on web Home). Not drawn on Home. READ
- M3. Expected income not counted lines and input-cleaning warnings on Home. Not drawn. READ
- M4. "Which decisions this entry changed" after a log. Web does it in the Server Action only; POST /api/events does not return it. API needs it in the reply, or the app diffs two plans. READ (actions/events.ts:16-26)
- M5. Overdue bill ("Was due 1 Nov") and "Not covered" bill rows. Not drawn on Home or Bills. READ
- M6. Next salary plan warnings and next-cycle goal status. Not drawn. READ (NextSalaryCard.tsx:26-30,55-60)
- M7. Showing which email is logged in. Not drawn in Settings. READ
- M8. GET routes: no list routes for bills, incomes, goals, profile, events, and GET /api/plan lacks the HomeData fields. Budget tab, Settings and History need them. Entry history by cycle needs paged events by date range. READ (survey section 2; this report B1)
- M9. First-login setup: web signup creates the Profile in one go. With Clerk, the API must create User + Profile on first call or via Onboarding. Not planned. INFERRED
- M10. Account deletion API route. Wireframe exists (Delete account), PLAN has it, but no route exists in the web app to copy. READ
- M11. Store reviewer demo account with Clerk (PLAN section 13 "reviewer demo login"). create-demo.ts is password based. READ
- M12. Money unit change in the DB and zod (paise columns are a PLAN section 8 item; zod rupeesField and MAX_EVENT_AMOUNT have no task yet). READ

## Safe to delete src/ when
- [ ] packages/engine exists with the 8 engine files and all 7 test files, and all engine tests pass from there.
- [ ] Engine fixtures no longer import src/lib/sample-data.ts (copy of the sample rows inside the engine tests).
- [ ] validation.ts, events.ts, service-result.ts, format-ui.ts copied to packages/shared, or a task says they are rebuilt later from this report.
- [ ] `todayInIndia` has a home outside plan-service.ts.
- [ ] prisma/ (schema, 4 migrations, lock) kept and not deleted with src/; a decision on where it lives (stays at root until apps/api exists, or moves).
- [ ] package.json scripts that point at src or Next (dev, build, start, demo:create, postinstall) updated or removed in the same task; `npm run typecheck` still clean.
- [ ] tsconfig `@/*` -> `./src/*` path removed or changed.
- [ ] Next.js, react-dom, tailwind, jose, bcryptjs dependencies: remove or keep, decided in the delete task.
- [ ] This report kept in docs/ as the record of what the web app did (Tables A to C).
- [ ] Shahid confirms the 100x-off web app is not used by anyone before the delete (decided 29 Nov, re-check only).

## Commands run (key output)
- `git status --short`: ` M apps/mobile/src/uniwind-types.d.ts`, ` M docs/PROJECT_STATE.md`, `?? docs/tasks/021-web-app-feature-list.md`. READ
- `git diff --numstat apps/mobile/src/uniwind-types.d.ts`: empty output. READ
- `find src prisma scripts -type f`: 68 src files, 7 prisma files (schema, 4 migrations, lock), 1 script. READ
- `grep -n "INTEGER" prisma/migrations/20261031075122_init/migration.sql`: 12 INTEGER columns, 7 of them money. READ
- `grep -c "it(" src/lib/engine/__tests__/*.ts`: plan 25, format 17, dates 11, balance 10, next 10, late 4. READ
- `npm run typecheck`: `tsc --noEmit`, no errors printed. READ

## File count check
- Table A + B6 + B4 + B3: 22 page/component/style files + 14 lib files (validation, events, service-result, http, prisma, plan-service, settings-service, sample-data, format-ui, 4 auth, middleware) = 36. READ
- B2 Server Actions: 3 files. B1 API: 14 route files. B5 engine: 15 files (8 source + 6 tests + fixtures). 36 + 3 + 14 + 15 = 68 = `find src -type f`. READ
- B7: 7 prisma files + scripts/create-demo.ts. READ

## Done means
- Report exists with Tables A, B, C, the Missing list and the delete checklist: PASS. READ (this file)
- Every one of the 68 src files, the prisma files and create-demo.ts appears in a table, with a count check line: PASS. READ (File count check above)
- All 18 API handlers and every Server Action listed with a destination: PASS (B1 has 18 rows, B2 has 13 actions + helpers). READ
- `git status` shows only the new report plus the task file Status line: PASS, besides the pre-existing PROJECT_STATE.md (from /next) and the line-ending-only uniwind-types.d.ts. READ
- `npm run typecheck` clean: PASS, no errors. READ

## Found, not fixed
- F1. Paise vs DB size: money columns are Postgres INTEGER. In paise the largest value is ₹2,14,74,836.47, but MAX_EVENT_AMOUNT allows ₹10 crore (events.ts:17-18 says "well inside the database's integer range", true only for rupees). The paise columns (PLAN section 8) need BigInt, or the limit drops below ₹2 crore. Decision for Shahid. READ (migration), INFERRED (fix options)
- F2. The plan is built twice per GET /api/plan/next (buildPlan inside buildNextSalaryPlan) and twice more per log (getDecisionSentences before and after). Survey risk 9. READ
- F3. Web Home sorts warnings into "shortfall" and "other" by matching English text (page.tsx:50-52). If the engine rewords a warning, it moves to the wrong colour. Mobile should get a kind flag from the engine instead. READ (code), INFERRED (fix)
- F4. BoldRupees regex `₹[\d,]+` (BoldRupees.tsx:3) bolds "₹706" but not ".82" now that sentences show paise (task 020). Mobile must not copy this regex. READ (regex), INFERRED (effect)
- F5. validation.ts message "must be whole rupees, without paise" (validation.ts:59) contradicts the paise decision. Part of M12. READ
- F6. events.ts:4 EVENT_TYPES and engine types.ts:56 and the Prisma enum list the same 5 types three times (survey risk 14). READ
- F7. Bill delete leaves its bill_paid events, which the engine then treats as plain expenses (survey risk 3). Mobile Bills delete needs a rule. READ (survey), INFERRED (effect)

## Could not verify
- Whether the web app still runs (not started; it shows 100x amounts after task 020 anyway). INFERRED
- Engine tests not re-run in this task (count 79 is from grep, not a run). READ
- The real database state and Clerk behaviour. Not connected, not in scope.
