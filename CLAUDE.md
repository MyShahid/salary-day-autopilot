# Spendura

Mobile app (Android first, then iOS) for salaried people in India. Shows what is safe to spend until the next salary and explains every decision in plain words. Rebuild of the hackathon web app "Salary Day Autopilot".

## Where things are
- Plan: docs/PLAN.md (read only the section you need)
- State and next step: docs/PROJECT_STATE.md
- Codebase map: docs/reports/000-survey.md
- Tasks: docs/tasks/ | Reports: docs/reports/ | Audits: docs/audits/

## Stack
- Today: Next.js 15.5 web app, React 19, TypeScript, Tailwind 4, Prisma 6.19, PostgreSQL, zod 4, Vitest.
- Target monorepo: apps/mobile (Expo), apps/api (Hono or Fastify + Prisma), apps/web (landing, privacy, delete-account), packages/engine (money engine), packages/shared (zod schemas, types).
- Auth: Clerk. DB: Neon PostgreSQL, AWS Singapore. API host must be in Singapore too.

## Commands
- `npx vitest run <path>`: run one test file (the default way to test). Tests live in packages/engine/src/__tests__/.
- `npm run typecheck`: `tsc --noEmit`.
- `npm run dev`: `next dev`.
- `npm run build`: `prisma generate && next build`.
- `npm run start`: `next start`.
- `npm test`: `vitest run`, full suite (57 tests). Ask first.
- `npm run db:migrate`: `prisma migrate dev`. Ask first.
- `npm run db:deploy`: `prisma migrate deploy`. Ask first.
- `npm run demo:create`: `tsx scripts/create-demo.ts`, writes a demo user to the DB. Ask first.
- `postinstall` runs `prisma generate` on every install.
- No lint script, no ESLint. No vitest config (defaults).
- Env var names: `DATABASE_URL`, `SESSION_SECRET` (min 32 chars), `NODE_ENV`. See .env.example.

## Code rules
- AI never calculates money. The engine does all maths. AI only parses input and explains output.
- IMPORTANT: never change engine logic without a test that proves the change.
- Money is whole rupees (Int) in today's code. No floats for money, ever. Decided 26 Nov: money moves to whole paise (Int) in a test-backed engine task before Development (docs/PLAN.md section 6).
- Every DB query is scoped by the authenticated user.id. Never accept userId from the client.
- zod validation on every input.
- Migrations are additive only and ship with the code that needs them.
- Build entitlement checks from day one (everything free at launch).

## Gotchas
- Engine lives in packages/engine/src (task 022). Its test fixtures use their own Prisma-free copy of the sample rows (`__tests__/sample-data.ts`); src/lib/sample-data.ts is still used by web sign-up and scripts/create-demo.ts. The web app reaches the engine through the tsconfig path `@/lib/engine/*`.
- `packages/engine/src/index.ts` is the package entry (`@spendura/engine`), but nothing imports it yet. The app imports engine files directly.
- `checkInvariant` runs only in tests (via `fixtures.plan()`), never in production.
- `DEFAULT_HOLIDAYS` is an exported mutable array.
- Bill kind (rent, emi, card...) is guessed from the bill name by `inferKind` (`plan.ts:51`), but only when kind is unset. Renaming such a bill can change its priority.
- Events link to bills and incomes only by `Event.note` text. No foreign key.
- Logging `salary_received` clears `unpaidLeaveDays` and `nextSalaryDate`. Undo does not restore them (`plan-service.ts:154-159`).
- Route handlers do no auth or validation. Services call `getCurrentUser()` and zod. `api/events/*` parse JSON directly, not via `http.ts`.
- `todayInIndia` lives in `plan-service.ts` and settings code imports it from there.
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
