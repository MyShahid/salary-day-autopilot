# 021: Web app feature list: every feature and connection, and where it goes
Type: investigation
Goal: Before src/ is deleted, list every feature and connection of the old web app with the place it goes in apps/mobile, apps/api, packages/engine or packages/shared (or "drop" with the reason), so nothing is lost.

Context facts:
- Web app scrapped, decided (Shahid, 29 Nov: "web app scrap kro bhai, jo bhi h sab ab phone ... uske features and connections sab chiaye bass"). Everything moves to the phone app; features and connections (database, login, saving and loading data) go to apps/mobile and the API. apps/web stays only as landing, privacy and delete-account pages. READ (docs/PLAN.md section 6, "Web app scrapped, decided")
- Order decided (Shahid, 29 Nov): (1) this feature list investigation; (2) engine moves to packages/engine; (3) delete src/ in its own task, keeping prisma/schema.prisma for apps/api. Then the engine rules task, then the engine in the app with paise on screen ("keep the order", 29 Nov). READ (docs/PLAN.md section 6)
- Target monorepo: apps/mobile (Expo), apps/api (Hono or Fastify + Prisma), apps/web (landing, privacy, delete-account), packages/engine, packages/shared (zod schemas, types). Auth: Clerk; app sends `Authorization: Bearer <token>`, API maps it to user.id; never accept userId from the client. READ (CLAUDE.md Stack; docs/PLAN.md section 8 Key flows)
- Files in the web app today (READ, find 29 Nov): 68 files under src/, plus prisma/schema.prisma, 4 migrations, migration_lock.toml, scripts/create-demo.ts.
  - Pages: src/app/page.tsx (Home), login/page.tsx, signup/page.tsx, settings/page.tsx, loading.tsx x2, layout.tsx, globals.css.
  - Server Actions: src/app/actions/auth.ts, events.ts, settings.ts.
  - API routes (18 handlers in 14 route files, counted from survey section 2): me, plan, plan/next, events, events/[id], bills, bills/[id], incomes, incomes/[id], goals, goals/[id], profile, profile/balance, profile/next-salary.
  - Components: AuthForm, home/{LogEventForm, NextSalaryCard, RecentEntries}, nav/{TopNav, NavLinks}, plan/{BoldRupees, DecisionList}, settings/{ActionForm, BillFrequencyFields, DeleteForm, ShowMore}, toast/ToastProvider, ui/Card.
  - lib: prisma.ts, validation.ts, http.ts, service-result.ts, events.ts, plan-service.ts, settings-service.ts, sample-data.ts, format-ui.ts, auth/{current-user, password, session, session-token}.ts, middleware.ts.
  - Engine: src/lib/engine/{dates, format, index, invariant, next, plan, types, validate}.ts and __tests__ (6 test files + fixtures.ts, 79 tests after task 020).
- Survey already has a reuse table (docs/reports/000-survey.md section 7) and route tables (section 2). Use them as the starting point, but check each item against the code again; the survey is from 20 Nov, before tasks 014, 019 and 020 changed the engine. READ (survey)
- Survey section 7 summary (READ): engine -> packages/engine; validation.ts, events.ts, service-result.ts, format-ui.ts -> packages/shared; sample-data.ts, plan-service.ts, settings-service.ts, http.ts, prisma.ts, app/api/** -> rewrite for API; lib/auth/*, middleware.ts, actions/auth.ts, AuthForm.tsx -> drop (Clerk); app/actions/* -> drop (each has an API twin); prisma schema + migrations -> API; create-demo.ts -> rewrite; components and pages -> drop, rebuilt in React Native.
- Known gaps the list must name (READ, survey section 2 and 8): no GET endpoints for bills, incomes, goals, profile or events; logEventAction returns "new decision sentences" but POST /api/events does not; undoing a salary does not restore unpaidLeaveDays and nextSalaryDate (plan-service.ts:154-159); events link to bills only by Event.note; sign-up fills fake sample data; no password reset, account deletion, rate limiting.
- After task 020 the engine takes whole paise but DB columns and the web app still hold rupees; the web app shows amounts 100x off (accepted 29 Nov). The list should note which items touch money units (DB columns, zod schemas with amount limits, MAX_EVENT_AMOUNT, NEW_SIGNUP_BALANCE, sample-data). INFERRED (task 020)
- apps/mobile today (READ, ls 29 Nov): src/app/(tabs), _layout.tsx, settings.tsx, style-check.tsx; components AddButton, Button, CountUpRupees, ListRow, Sheet, StatusChip, TabAddButton; data/fakeHome.ts; lib/money.ts; theme/tokens.ts, useTheme.ts. No engine, no API calls, no auth yet. There is no apps/api, apps/web or packages/ folder yet.
- Wireframes for the new screens: docs/design/wireframes.md. Map each web feature to its wireframe screen where one exists (Home, Quick add, Bills, Incomes, Goals, Next salary plan, Entry history, Settings, Delete account, Late and Unpaid leave sheets, Onboarding). READ (PROJECT_STATE Done log, tasks 004, 005, 012)

What to do:
1. Read every file under src/, prisma/ and scripts/ (skip nothing; tests can be read by name and describe blocks only).
2. Write docs/reports/021-web-app-feature-list.md with:
   - Table A, features a user sees: feature, where it is in the web app (file:line), where it goes (screen in apps/mobile + wireframe name), notes.
   - Table B, connections and backend pieces: each API route and Server Action, each service function, each DB table and migration, auth, env vars, scripts. Columns: item, file, destination (apps/api, packages/shared, packages/engine, apps/mobile, drop), reason.
   - Table C, rules and limits that must survive: every constant and zod limit (length limits, MAX_EVENT_AMOUNT, lookback days, date windows, user scoping with updateMany/deleteMany {id, userId}), with file:line and whether it is in rupees.
   - A "Missing in the mobile plan" list: anything in the web app that no wireframe or PLAN line covers yet.
   - A "Safe to delete src/ when" checklist for the delete task.
   - Every row tagged READ or INFERRED.
3. Change no code. Write only the report.

Files likely touched:
- docs/reports/021-web-app-feature-list.md (new)

Done means:
- Report exists with Tables A, B, C, the Missing list and the delete checklist.
- Every one of the 68 src files, the prisma files and scripts/create-demo.ts appears in at least one table (report has a file count check line).
- Every one of the 18 API handlers and every Server Action is listed with a destination.
- `git status` shows only the new report (plus the task file Status line).
- Verify with: `git status --short` and `npm run typecheck` (should still be clean, since no code changed).

Out of scope:
- Moving the engine, creating apps/api or packages/, deleting src/.
- Any code, schema or migration change.
- Writing new wireframes; only point out gaps.
- Running the dev server, tests beyond typecheck, or any DB command.

Safety notes: Read only. No DB connection, no Prisma commands, no seeds. Do not open .env (names of env vars only, from code). No engine change.
Status: accepted
