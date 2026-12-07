# Spendura

Mobile app (Android first, then iOS) for salaried people in India. Shows what is safe to spend until the next salary and explains every decision in plain words. Rebuild of the hackathon web app "Salary Day Autopilot".

## Where things are
- Plan: docs/PLAN.md (read only the section you need)
- State and next step: docs/PROJECT_STATE.md
- Codebase map: docs/reports/000-survey.md
- Tasks: docs/tasks/ | Reports: docs/reports/ | Audits: docs/audits/

## Stack
- Today: packages/engine (TypeScript money engine, Vitest tests), prisma/ schema and migrations (Prisma 6.19, PostgreSQL) kept for apps/api, apps/mobile (Expo). Root deps: @prisma/client, zod 4. Old Next.js web app deleted in task 023.
- Target monorepo: apps/mobile (Expo), apps/api (Hono or Fastify + Prisma), apps/web (landing, privacy, delete-account), packages/engine (money engine), packages/shared (zod schemas, types).
- Auth: Clerk. DB: Neon PostgreSQL, AWS Singapore. API host must be in Singapore too.

## Commands
- `npx vitest run <path>`: run one test file (the default way to test). Tests live in packages/engine/src/__tests__/.
- `npm run typecheck`: `tsc --noEmit`.
- `npm test`: `vitest run`, full suite (120 tests, 7 files). Ask first.
- `npm run db:migrate`: `prisma migrate dev`. Ask first.
- `npm run db:deploy`: `prisma migrate deploy`. Ask first.
- `postinstall` runs `prisma generate` on every install.
- No lint script, no ESLint. No vitest config (defaults).
- Env var names: `DATABASE_URL`, `NODE_ENV`. See .env.example. `SESSION_SECRET` there was for the deleted web login; auth is Clerk.

## Code rules
- AI never calculates money. The engine does all maths. AI only parses input and explains output.
- IMPORTANT: never change engine logic without a test that proves the change.
- Money is whole rupees (Int) in today's code. No floats for money, ever. Decided 26 Nov: money moves to whole paise (Int) in a test-backed engine task before Development (docs/PLAN.md section 6).
- Every DB query is scoped by the authenticated user.id. Never accept userId from the client.
- zod validation on every input.
- Migrations are additive only and ship with the code that needs them.
- Build entitlement checks from day one (everything free at launch).

## Gotchas
- Engine lives in packages/engine/src (task 022). Its test fixtures use their own Prisma-free copy of the sample rows (`__tests__/sample-data.ts`), the only copy left.
- `packages/engine/src/index.ts` is the package entry (`@spendura/engine`), but nothing imports the engine yet.
- `checkInvariant` runs only in tests (via `fixtures.plan()`), never in production.
- `DEFAULT_HOLIDAYS` is an exported mutable array.
- Bill kind (rent, emi, card...) is guessed from the bill name by `inferKind` (`plan.ts:51`), but only when kind is unset. Renaming such a bill can change its priority.
- Events link to bills and incomes only by `Event.note` text. No foreign key.
- Web app (deleted in task 023) cleared `unpaidLeaveDays` and `nextSalaryDate` on `salary_received`, and undo did not restore them. Decide undo behaviour when rebuilding in apps/api.
- Web app route handlers did no auth or validation (services did). In apps/api, every route checks auth and zod itself.
- `todayInIndia` was a web one-liner over the engine's `toIndiaDate` (`dates.ts`). Rebuild it in apps/api.
- Engine needs `Intl.DateTimeFormat` with `timeZone`. Hermes passed NumberFormat('en-IN') and DateTimeFormat with timeZone on Android (task 010). Other Intl calls the engine uses are still unchecked.

## Workflow
- One task at a time: /next, then /do NNN, then /clear, then /audit NNN. /release only when Shahid asks.
- Do only what the task file says. No refactors, no extra fixes. Put anything else under "Found, not fixed".
- Tag every claim READ (checked) or INFERRED (guess). Never write "consistent with".
- Output in short English. No em dashes. No long recaps.
- Every idea, plan or decision Shahid gives in chat goes into docs/PLAN.md in the same turn, dated, before replying. Memory alone is not enough. A Claude suggestion Shahid has not confirmed goes under "Open", not as decided.
- Only /next and /release make local commits. Never push. Never suggest shipping.

## Safety
- Never run the full test suite, a seed, prisma migrate reset/dev or db push without asking. Run single test files.
- Ask before any write to a database. No DELETE, TRUNCATE, DROP or UPDATE on a shared database.
- Seeds are INSERT only and safe to run twice.
- Never open .env files or print secrets. No secrets in code, commits or docs.

## Compaction
When compacting, keep: current task number, files changed, commands run and their results.
