# 001: Fill CLAUDE.md Commands and Gotchas from the survey
Type: small change
Goal: Fill the empty "## Commands" section of CLAUDE.md and add a short "## Gotchas" section, using only facts from the survey.

Context facts:
- CLAUDE.md has a "## Commands" heading with nothing under it, between "## Stack" and "## Code rules". There is no "## Gotchas" section. (READ, CLAUDE.md)
- package.json scripts (READ, package.json and survey section 1 "package.json"):
  - `dev`: `next dev`
  - `build`: `prisma generate && next build`
  - `start`: `next start`
  - `typecheck`: `tsc --noEmit`
  - `test`: `vitest run`
  - `postinstall`: `prisma generate`
  - `db:migrate`: `prisma migrate dev`
  - `db:deploy`: `prisma migrate deploy`
  - `demo:create`: `tsx scripts/create-demo.ts` (writes a demo user to the DB)
- No lint script, no ESLint dependency or config. No vitest config, Vitest runs with defaults. (survey section 1 "Config files")
- Test files: `src/lib/engine/__tests__/` holds plan.test.ts, dates.test.ts, balance.test.ts, next.test.ts, late.test.ts, plus fixtures.ts. 57 tests, never run by the survey. (survey section 6)
- CLAUDE.md Safety already says: never run the full test suite, a seed, prisma migrate reset/dev or db push without asking; run single test files. So Commands must mark `npm test`, `db:migrate`, `db:deploy`, `demo:create` as "ask first". Single test file command: `npx vitest run <path>`.
- Env var names only: `DATABASE_URL`, `SESSION_SECRET` (min 32 chars), `NODE_ENV`. `.env.example` lists the first two. (survey section 1 "Env variables")
- Gotchas to include (each one line, all from survey):
  - Engine test `fixtures.ts` imports `../../sample-data`, which imports a Prisma type. Engine tests cannot move to packages/engine until fixed. (survey 3 "Imports and purity")
  - `engine/index.ts` barrel is never imported; app imports engine files directly. (survey 3)
  - `checkInvariant` runs only in tests via `fixtures.plan()`, never in production. (survey 3 "Invariant check")
  - `DEFAULT_HOLIDAYS` is an exported mutable array. (survey 3)
  - Bill kind (rent, emi, card...) is guessed from the bill name by `inferKind` regex (`plan.ts:51`), so renaming a bill can change its priority. (survey 8 item 5)
  - Events link to bills and incomes only by `Event.note` text, no foreign key. (survey 4, 8 item 3)
  - Logging `salary_received` clears `unpaidLeaveDays` and `nextSalaryDate`; undo does not restore them (`plan-service.ts:154-159`). (survey 8 item 1)
  - Route handlers do no auth or validation themselves; services call `getCurrentUser()` and zod. `api/events/*` parse JSON directly instead of `http.ts` helpers. (survey 2, 8 item 12)
  - `todayInIndia` lives in `plan-service.ts` and is imported by settings code. (survey 8 item 15)
  - Engine needs `Intl.DateTimeFormat` with `timeZone`; Hermes support unchecked. (survey 7)

Files likely touched:
- CLAUDE.md
- docs/reports/001-fill-claude-md.md (new report)

Done means:
- "## Commands" lists every script above, one line each, with "ask first" on `npm test`, `db:migrate`, `db:deploy`, `demo:create`, and the single-file test command.
- It states there is no lint script.
- New "## Gotchas" section right after "## Code rules" (or after Commands), max 12 lines, each line from the facts above.
- No other CLAUDE.md section changed. No em dashes. Short English.
- Report written to docs/reports/001-fill-claude-md.md with READ/INFERRED tags.
- Verify with: `npx vitest run src/lib/engine/__tests__/dates.test.ts` (proves the documented single-file command works) and `git diff --stat` shows only CLAUDE.md plus the report (CLAUDE.md is untracked, so use `git status --short`).

Out of scope:
- Fixing any gotcha. Adding lint, vitest config or CI.
- Editing PLAN.md, PROJECT_STATE.md, survey, .claude files.
- Running `npm test`, typecheck on the whole repo is allowed but not required.

Safety notes:
- No DB access. Do not run db:migrate, db:deploy, demo:create.
- Do not open .env. Write env var names only.
- No engine change.

Status: accepted
