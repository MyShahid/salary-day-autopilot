# Salary Day Autopilot: survey for the Spendura rebuild

**Short version:** The money engine in `src/lib/engine` is pure TypeScript with no outside imports, so it can move to `packages/engine` almost unchanged. The zod schemas can move to `packages/shared` with small changes. Auth and the services that read and write the database have to be rewritten, because they depend on Next.js cookies and React `cache`. The bigger problems are in the design, not the code: bills and payments are linked only by name, unpaid-leave and late-salary settings are lost when a salary entry is undone, the engine treats a late salary as already arrived once payday has passed (traced in the code, not run), and three auth features are missing (rate limiting, password reset, email verification), plus account deletion.

Tags: **READ** means I read the code that shows it. **INFERRED** means I worked it out from code I read but did not run it.

I made no file edits. I did not install anything, run the dev server or the tests, run Prisma commands, or connect to the database. I did not open `.env`; I only saw that it exists.

---

## 0. Git check (READ)
- **Branch:** `main`. The working tree is clean, with no uncommitted changes.
- **Remote:** local `main` and `origin/main` are both `3bf7e44`, so they match.
- **Branches:** only `main` and `origin/main` (`origin/HEAD` points to `origin/main`). There are no other branches.
- **History:** 8 commits, from `b41d9a1 Auth + money engine + 33 tests` to `3bf7e44 Remove em dashes, nav layout`.
- **Tracked files:** neither `.env` nor `tsconfig.tsbuildinfo` is tracked. `git ls-files` lists only `.env.example`.

## 1. Structure

### Folder tree (READ)
```
prisma/schema.prisma, migrations/{4 folders}, migration_lock.toml
scripts/create-demo.ts
src/middleware.ts
src/app/  layout.tsx, page.tsx, loading.tsx, globals.css
          login/page.tsx, signup/page.tsx, settings/{page,loading}.tsx
          actions/{auth,events,settings}.ts
          api/{me, plan, plan/next, events, events/[id], bills, bills/[id], incomes, incomes/[id],
               goals, goals/[id], profile, profile/balance, profile/next-salary}/route.ts
src/components/ AuthForm, home/{LogEventForm,NextSalaryCard,RecentEntries}, nav/{TopNav,NavLinks},
                plan/{BoldRupees,DecisionList}, settings/{ActionForm,BillFrequencyFields,DeleteForm,ShowMore},
                toast/ToastProvider, ui/Card
src/lib/  prisma.ts, validation.ts, http.ts, service-result.ts, events.ts, plan-service.ts,
          settings-service.ts, sample-data.ts, format-ui.ts, auth/{current-user,password,session,session-token}.ts
          engine/{dates,format,index,invariant,next,plan,types,validate}.ts + __tests__/{5 tests + fixtures}
```

### package.json (READ)
- **Scripts:**
  - `dev`, `build` (`prisma generate && next build`), `start`, `typecheck`
  - `test` (`vitest run`), `postinstall` (`prisma generate`)
  - `db:migrate`, `db:deploy`, `demo:create` (`tsx scripts/create-demo.ts`)
- **Dependencies:** next 15.5.28, react/react-dom 19.1.10, @prisma/client and prisma 6.19.3, zod 4.6.7, jose 6.2.14, bcryptjs 3.0.3.
- **Dev dependencies:** tailwindcss and @tailwindcss/postcss 4.3.3, vitest 5.0.5, typescript 5.9.3, tsx 4.23.15.
- There is no lint script and no ESLint dependency.

### Config files (READ)
- **`tsconfig.json`:** strict, target ES2017, `lib` includes `esnext`, `paths` maps `@/*` to `./src/*`, bundler resolution.
- **`next.config.ts`:** empty.
- **`postcss.config.mjs`:** Tailwind v4 only. There is no `tailwind.config` file; `globals.css` uses `@import "tailwindcss"`.
- **Not present:** no vitest config (Vitest runs with defaults), no ESLint config.
- **`src/middleware.ts`:** covered in section 5.

### Env variables, names only (READ)
- `DATABASE_URL` (`schema.prisma:11`)
- `SESSION_SECRET` (`session-token.ts:8`)
- `NODE_ENV` (`session.ts:14`, `prisma.ts:8`)
- `.env.example` lists `DATABASE_URL` and `SESSION_SECRET`.

## 2. Routes and actions

### Pages (READ)
| Path | Shows | Data |
|---|---|---|
| `/` (`app/page.tsx`) | Status banner, safe-to-spend, next action, warnings, log form, upcoming bills, goals, recent entries, decision list, next-salary card | `getCurrentUser()` and `getPlanForUser()` |
| `/login` and `/signup` | `AuthForm` | Redirects to `/` if already logged in |
| `/settings` | "My details": name, balance, salary, next salary, bills, incomes, goals | `getCurrentUser()`, `getSettingsData()`, `todayInIndia()`. `?welcome=1` shows a banner |
| `loading.tsx` (for `/` and `/settings`) | Loading skeletons | None |

### API routes (READ)
None of the route handlers checks auth or validates input itself. They pass the raw body to a service function. Every service function calls `getCurrentUser()` and returns 401 if there is no user, then runs the zod schema shown below. Middleware also returns 401 for `/api/*` when the cookie is missing.

| Method and path | Zod schema (in the service) | Returns |
|---|---|---|
| GET `/api/me` | none (checks auth in the route) | `{id,email,name}` |
| PATCH `/api/me` | `nameSchema` | `{saved:true}` |
| GET `/api/plan` | none | `Plan` |
| GET `/api/plan/next` | none | `NextSalaryPlan`, or 500 with `nextError` |
| POST `/api/events` | `addEventSchema(today)` | 201 `{id}` |
| DELETE `/api/events/[id]` | `eventIdSchema` | `{id}` |
| POST `/api/bills` | `billSchema` | 201 `{id}` |
| PATCH and DELETE `/api/bills/[id]` | `itemIdSchema` + `billSchema` | `{id}` |
| POST `/api/incomes` | `incomeSchema` | 201 `{id}` |
| PATCH and DELETE `/api/incomes/[id]` | `itemIdSchema` + `incomeSchema` | `{id}` |
| POST `/api/goals` | `goalSchema(today)` | 201 `{id}` |
| PATCH and DELETE `/api/goals/[id]` | `itemIdSchema` + `goalSchema` | `{id}` |
| PATCH `/api/profile` | `profileSchema` | `{saved:true}` |
| PUT `/api/profile/balance` | `balanceSchema` | `{saved:true}` |
| PATCH `/api/profile/next-salary` | `nextSalarySchema(today)` | `{saved:true}` |

There are no GET endpoints for listing bills, incomes, goals, the profile or events (READ). The mobile app will need them.

### Server Actions (READ)
**`actions/auth.ts`**
- **`signup`:** validates with `signupSchema`, hashes the password, then creates the user and the sample data in one nested create. Sets the session cookie and redirects to `/settings?welcome=1`. No auth check (none is needed).
- **`login`:** validates with `loginSchema`, then `findUnique` by email and a bcrypt compare. Re-hashes the password if its cost is out of date, sets the cookie and redirects to `/`.
- **`logout`:** deletes the cookie and redirects to `/login`.

**`actions/events.ts`**
- **`logEventAction`:** calls `addEvent`. It also calls `getDecisionSentences()` before and after the save, so it can report which decision sentences are new.
- **`undoEventAction`:** calls `deleteEvent`.

**`actions/settings.ts`** (each one calls a service function, which does the validation and the auth check)
- `saveProfileAction`, `saveNameAction`, `saveNextSalaryAction`, `saveBalanceAction`
- `saveBillAction`, `saveIncomeAction`, `saveGoalAction`: create when there is no `id`, update when there is one
- `deleteItemAction`: deletes a bill, income or goal depending on `kind`

### Server Action vs API route (READ)
| Server Action | API route |
|---|---|
| signup, login, logout | **None.** Clerk will replace these |
| logEventAction | POST `/api/events` (does not return the "new decision sentences" list) |
| undoEventAction | DELETE `/api/events/[id]` |
| saveProfileAction | PATCH `/api/profile` |
| saveNameAction | PATCH `/api/me` |
| saveNextSalaryAction | PATCH `/api/profile/next-salary` |
| saveBalanceAction | PUT `/api/profile/balance` |
| saveBill / Income / GoalAction | POST on the collection route, PATCH on `[id]` |
| deleteItemAction | DELETE on `/api/{bills,incomes,goals}/[id]` |

## 3. Money engine (`src/lib/engine`)

### Files and exports (READ)
**`dates.ts`**
- Types: `ISODate`, `Holiday`. Constants: `DEFAULT_HOLIDAYS`, `INDIA_TIMEZONE`.
- `parseISODate(s)`: returns `{y,m,d}` or null.
- `daysInMonth`, `addMonths`, `addDays`, `daysBetween`: calendar arithmetic.
- `clampDueDate(y,m,day)`: moves a day like 31 Feb to the last day of the month.
- `isWorkingDay`: not a weekend or a holiday.
- `actualPayDate(y,m,payDay,holidays)`: moves payday forward to the next working day (at most 31 tries).
- `toIndiaDate(Date|string)`: the Asia/Kolkata calendar date, using `Intl.DateTimeFormat`.
- `yearMonthOf`.
- `payCycle(today,payDay,holidays)`: returns `{start,end,startYear,startMonth}` and looks back up to 2 months.

**`format.ts`**
- `formatRupees(n)`: Indian digit grouping.
- `formatDate(d, relativeTo)`: "1 Dec", or "15 Feb 2027" when the year differs.

**`validate.ts`**
- `cleanInput(raw)`: turns any input into a `CleanInput` and never throws. Bad values become defaults, with warnings.
- Exports `DEFAULT_EMERGENCY_BUFFER` and `DEFAULT_SPENDING_FLOOR`.

**`plan.ts`**
- `buildPlan(input,today)`: returns the `Plan`, with a second pass when the next salary is late.
- `planCycle(input,today,next?,hold?)`: the core allocator.
- `prepareNextCycle`: builds the `NextCycleSetup`.
- `billsBeforeLateSalary`: lists the `UpcomingBill[]` that fall due before a late salary.
- `safeBuildPlan`: never throws; returns `{ok,plan}` or `{ok,error}`.
- `EngineInputError`.

**`next.ts`**
- `buildNextSalaryPlan(input,today)`: returns the `NextSalaryPlan`.
- `safeBuildNextSalaryPlan`.

**`invariant.ts`**
- `checkInvariant(plan)`: throws if the numbers don't add up.

**`types.ts`**
- All input and output types. The input types match Prisma rows, so database results can be passed straight in.

**`index.ts`**
- A barrel file that re-exports everything. **Nothing imports it.** The app imports the files directly (grep).

### Priority order and cut order (READ)
- **Funding order** (`plan.ts:33`):
  `carry → rent → emi → bill → card → yearly → living → buffer → goal → hold → spending`
  - Within a kind, bills sort by the `priority` field (`:417`). Goals sort by deadline.
  - Goals only get money above the spending floor (`:443`). Spending gets whatever is left.
- **Kind is guessed from the bill name** (`inferKind`, `:51`):
  - yearly frequency → `yearly`
  - name matches `/credit\s*card/` → `card`
  - `/\brent\b/` → `rent`
  - `/\bemi\b|\bloan\b/` → `emi`
  - `isVariable` → `living`
  - anything else → `bill`
- **Cut order** when the salary comes in short: the funding order reversed (`:460`). Spending, then goals (latest deadline first), then buffer, then living, yearly, card, bill, emi, rent and carry. The `hold` bucket is added after cuts, so it is never cut.
- **Expense draw order** (`:568`): spending, then buffer, then goals (reversed), then living (reversed). Expenses never use bill money. Anything left over becomes "uncovered" and counts toward the shortfall.

### Unpaid leave (READ)
- `leaveCut = min(salary, round(salary × days / 30))` (`plan.ts:141`).
- The cut applies **only to the next-salary plan.** It is treated as the gap between expected and actual salary (`salaryGap`, `:284`) and cut from the bottom up, with one summary sentence (`:492-504`).

### Late salary (READ)
1. `buildPlan` plans this cycle.
2. `prepareNextCycle` sets `salaryDate = nextSalaryDate`, but only when it is after the pay date. It is capped at the day before the following pay date (`:133-138`).
3. `billsBeforeLateSalary` makes a provisional plan for the next cycle and keeps the bills due from the pay date up to (not including) `salaryDate`.
4. If those bills total more than 0, this cycle is re-planned with a `hold` bucket taken from spending money (`:509-517`).
5. In `next.ts`, those bills are paid from hold + spending left, then from this cycle's buffer. What gets paid becomes `prepaid`, which lowers the next cycle's bill targets. Anything unpaid becomes a shortfall decision and a warning.
6. `carryIn = bufferLeft − current.shortfall`. A negative value becomes a "carry" bucket that is funded first.

### Next salary plan (READ)
- Runs `planCycle` on a new input: balance 0, no events, yearly set-asides and goal money counted as already saved (`:146-153`), starting on `salaryDate`.
- The opening balance is `max(0, carryIn)`.

### Invariant check (READ)
- Checks that available = opening + salary + income, and that the buckets add up to available.
- Checks that every bucket satisfies `left = planned − spent` and `planned ≤ target` (except spending).
- Checks that shortfall = unfunded + uncovered, and that every outflow is accounted for.
- Checks that safe-to-spend is between 0 and spending left, and that status is "short" exactly when there is a shortfall.
- Checks that decision sentences have no `%`, `NaN`, `undefined` or `null`.
- **Production code never calls it.** Only tests call it, through `fixtures.plan()` (grep).

### Hardcoded values (READ)
**Engine**
- Holidays (`dates.ts:11`): Pongal 15 Jan, Republic Day 26 Jan, Independence Day 15 Aug, Gandhi Jayanti 2 Oct, Christmas 25 Dec.
- `INDIA_TIMEZONE` = "Asia/Kolkata".
- Emergency buffer ₹2,000 and spending floor ₹3,000 (`validate.ts:8-9`).
- Default priority 99 (`validate.ts:190`).
- Leave divisor 30 (`plan.ts:141`).
- Loop limits: `paydaysUntil` 1200, `actualPayDate` 31, `payCycle` looks back 2 months.

**Outside the engine**
- `EVENT_LOOKBACK_DAYS` = 400 (`plan-service.ts:19`).
- `MAX_EVENT_AMOUNT` = ₹10 crore (`events.ts:17`).
- `NEW_SIGNUP_BALANCE` = 26,000; demo balance 20,000.
- Late salary date at most 62 days ahead; event dates no older than 366 days; goal deadlines at most 50 years ahead.
- bcrypt cost 10; session length 7 days; cookie name `sda_session`.
- Length limits: name 50, item name 60, note 200, bill or income name 100, id 64, email 254, password 8 characters to 72 bytes.

### Imports and purity (READ)
- Every engine import is relative (`./`). There are no imports from Prisma, Next.js, env or Node.
- The engine never reads the clock (`today` is always passed in). It has no I/O and no global mutable state. The one caveat is that `DEFAULT_HOLIDAYS` is an exported mutable array.
- It depends on `Intl.DateTimeFormat` with `timeZone` (`dates.ts:115`) and on `Array.prototype.at` (`plan.ts:388`).
- **Test coupling:** `__tests__/fixtures.ts:1` imports `../../sample-data`, which imports a Prisma type. The tests cannot move with the engine until that is fixed.
- **Conclusion:** the engine can move to a package as-is. The test fixture needs a copy of the sample data.

## 4. Data model and data flow

### Prisma schema (READ)
All money fields are `Int` (whole rupees). Every child table cascades on user delete.

| Model | Fields | Indexes and relations |
|---|---|---|
| User | id cuid, email @unique, name VarChar(50)?, passwordHash, createdAt | — |
| Profile | userId @id (FK), salaryAmount, payDay, currentBalance, balanceAsOf DateTime default now, unpaidLeaveDays default 0, nextSalaryDate Date? | 1:1 with User |
| Bill | id, userId, name, amount, dueDay, frequency enum(monthly, yearly), dueMonth?, priority, isVariable | @@index(userId) |
| Income | id, userId, name, amount, expectedDay, frequency enum(monthly, yearly, oneoff), isReliable | @@index(userId) |
| Goal | id, userId, name, targetAmount, savedAmount, deadline Date | @@index(userId) |
| Event | id, userId, type enum (5 values), amount, note?, date Date, createdAt | @@index([userId, date]) |

There is no unique constraint on `(userId, name)` for Bill or Income. Event has no foreign key to Bill or Income; the link is the `note` text.

### Migrations (READ)
1. `20261031075122_init`: creates the three enums and six tables, the unique index on email, the userId indexes and the cascading foreign keys.
2. `20261031083212_balance_as_of`: adds `Profile.balanceAsOf`, NOT NULL with default now.
3. `20261031085047_next_salary`: adds `Profile.nextSalaryDate` (DATE) and `unpaidLeaveDays` (default 0).
4. `20261031091601_user_name`: adds `User.name` VARCHAR(50).

### Prisma client and user scoping (READ)
- The client is created in `src/lib/prisma.ts`, as a singleton on `globalThis` outside production. The demo script creates its own client.
- **Queries not scoped by `user.id`:**
  - Login: `findUnique({where:{email}})` (`actions/auth.ts:74`), by design.
  - Sign-up create, by design.
  - `getCurrentUser`: `findUnique({where:{id: sessionUserId}})`.
  - The demo script's lookup by email.
- Every other query includes `userId`: all of `plan-service.ts` and `settings-service.ts`. Updates and deletes use `updateMany`/`deleteMany` with `{id, userId}`.

### Sign-up data (READ)
`actions/auth.ts:36-46` inserts the sample data from `buildSampleData` (`sample-data.ts`):
- **Profile:** salary 45,000, payday the 7th, balance 26,000 as of sign-up.
- **7 bills:**
  - Rent 15,000 on the 1st, priority 1
  - Bike EMI 6,000 on the 5th, priority 2
  - Money sent home 5,000 on the 10th, priority 3
  - Phone and internet 1,000 on the 10th, priority 4
  - Groceries and commute 8,000 on the 1st, variable, priority 5
  - Credit card 0 on the 22nd, variable, priority 6
  - Bike insurance 4,800 yearly on 15 Feb, priority 7
- **1 income:** Roommate share 3,000 on the 15th, monthly, not reliable.
- **1 goal:** Laptop, target 60,000, saved 12,000, deadline 1 April next year (India time).

### Flow from database to Home screen (READ)
1. `app/page.tsx:38` calls `getPlanForUser()` (`plan-service.ts:71`).
2. `loadPlanInput(user.id, today)` (`:40`) runs five parallel Prisma queries. Events come from the last 400 days.
3. The rows go straight into `safeBuildPlan(input, today)` and then `safeBuildNextSalaryPlan(input, today)`.
4. That produces `HomeData` (the plan, the 10 most recent events, bill and income names, the next-salary plan), which the page renders.

## 5. Auth (READ)
- **Sign-up, login, logout:** `actions/auth.ts`, `components/AuthForm.tsx` (uses `useActionState`) and `lib/auth/*`.
- **JWT:**
  - Library `jose`, HS256. The payload is empty except `sub` (user id), `iat` and `exp`; it expires after 7 days.
  - The secret comes from `SESSION_SECRET` and must be at least 32 characters, or the code throws.
- **Cookie:** `sda_session`, httpOnly, `secure` only in production, sameSite=lax, path `/`, maxAge 7 days (`session.ts:12`).
- **Middleware:**
  - Runs on everything except `_next/static`, `_next/image` and `favicon.ico`.
  - Skips exactly `/login` and `/signup`.
  - Only checks the signature. It sends pages to `/login` and returns a 401 JSON response for `/api/*`.
- **Password reset, email verification, account deletion and rate limiting are all absent.** I grepped `src` for `reset|verif|forgot|rate.?limit|throttle|delete.*user|user\.delete|csrf`. The only hits were form resets, bcrypt or JWT verify, and the item deletes. There are also no dependencies for any of these.

## 6. Tests (READ, counted from the files, not run)
There are **57 `it()` blocks**, with no `.skip`, `.only` or `.each`.

| File | Tests | What it covers |
|---|---|---|
| `plan.test.ts` | 22 | Normal month; salary ₹8,000 short; bill due on the 31st in February (including the leap year); emergency bigger than spare money; unreliable roommate income; credit card spends and payments; yearly insurance set-asides; laptop goal on track or not; bonus income; bills bigger than salary; invalid inputs; invariant passing and throwing; sentence format |
| `dates.test.ts` | 11 | `clampDueDate`, `actualPayDate` with weekends, holidays and Pongal, India timezone, pay cycle across month ends, `formatRupees` |
| `balance.test.ts` | 10 | Mid-cycle balance: bills before the balance count as paid, salary not counted twice, ordering on the balance day, card spends before the balance, yearly bills, stale balance, balance on payday, bad balance dates |
| `next.test.ts` | 10 | Next cycle funding, 3 and 1 leave days, late salary (part paid, fully paid, nothing spare, "late" date not actually late), carry-in of a shortfall, February cycle, bad leave or date inputs |
| `late.test.ts` | 4 | Hold removed from safe-to-spend, full hold, expenses can't use the hold, on-time salary |

`fixtures.ts` holds the Arjun sample input; its `plan()` helper always runs `checkInvariant`.

**No tests at all for:** `validation.ts` (every zod schema), `plan-service.ts`, `settings-service.ts`, auth (password, session, middleware), API routes, Server Actions, components, `format-ui.ts`, and the user-scoping rules.

## 7. Reuse for mobile

| Module | Decision | Why |
|---|---|---|
| `lib/engine/*.ts` (not tests) | Move to packages/engine | Pure and only imports itself |
| `lib/engine/__tests__` | Move to packages/engine | Make `fixtures.ts` stop importing `sample-data` (a Prisma type) |
| `lib/engine/index.ts` | Move and make it the package entry point | Currently unused, but it is the right public interface |
| `lib/engine/invariant.ts` | Move to packages/engine | Consider calling it on the API |
| `lib/validation.ts` | Move to packages/shared | Pure zod plus engine dates/format; imports `@/lib/events`, so that moves too |
| `lib/events.ts` | Move to packages/shared | Constants only |
| `lib/service-result.ts` | Move to packages/shared | Result type for both ends |
| `lib/format-ui.ts` | Move to packages/shared | Pure; duplicates part of `engine/format` |
| `lib/sample-data.ts` | Rewrite for API | Typed with `Prisma.UserCreateInput`; the data itself can stay |
| `lib/plan-service.ts`, `lib/settings-service.ts` | Rewrite for API | Logic is reusable; `getCurrentUser()` (cookies plus React `cache`) must become a Clerk userId parameter |
| `lib/http.ts` | Rewrite for API | Uses `NextResponse` |
| `lib/prisma.ts` | Rewrite for API | Simple; the hot-reload pattern is Next-specific |
| `lib/auth/*`, `middleware.ts`, `actions/auth.ts`, `AuthForm.tsx` | Drop | Clerk replaces them |
| `app/api/**` | Rewrite for API (Hono or Fastify) | Thin wrappers; route shapes can be kept |
| `app/actions/*` | Drop | Server Actions only; each already has an API equivalent |
| `prisma/schema.prisma` and migrations | Move to the API | The `User.passwordHash` column needs a Clerk-id change |
| `scripts/create-demo.ts` | Rewrite | Password-based demo, which won't work with Clerk |
| `components/**`, pages, `globals.css` | Drop (rewrite in React Native) | DOM, Tailwind, `<details>`, `window.confirm` (`DeleteForm.tsx:35`), `useActionState` with FormData |

**What ties code to Next.js or the browser** (READ):
- `next/headers` cookies (`session.ts`) and React `cache` (`current-user.ts`).
- `revalidatePath` in the actions; `NextResponse` in `http.ts` and the routes.
- FormData parsing in the actions; DOM-only components.

**The engine needs `Intl.DateTimeFormat` with a `timeZone`** (`toIndiaDate`). I could not check that Hermes supports this; it only matters if the engine also runs on the device.

## 8. Risks and smells (READ unless marked)
1. **Undoing a salary loses settings.** Logging `salary_received` clears `unpaidLeaveDays` and `nextSalaryDate` (`plan-service.ts:154-159`), but `deleteEvent` does not restore them.
   *Fix:* store the previous values on the event, or don't auto-clear.
2. **A late salary is treated as arrived once payday has passed** (INFERRED by tracing, not run). On a day after the normal payday but before the late date, `payCycle` starts the new cycle at the payday. `salary` then becomes `profile.salaryAmount`, as if it had arrived (`plan.ts:281-283`), and `prepareNextCycle` no longer sees the salary as late. `late.test.ts` only tests days before payday.
   *Fix:* treat `today < nextSalaryDate` as "salary not received yet".
3. **Bills and payments are linked by name** (`Event.note`, no foreign key).
   - After a bill is deleted, its `bill_paid` events become "didn't match any bill, treated as an expense" (`plan.ts:561-563`) (INFERRED).
   - The user's note is thrown away for `bill_paid` and for named income (`plan-service.ts:123-141`).
   *Fix:* add `billId` and `incomeId` foreign keys to Event.
4. **Duplicate names are possible.** There is no unique `(userId, name)` on Bill or Income. The check-then-create in `nameTaken` (`settings-service.ts:114`) can race, and so can `priority = last+1` (`:128`).
5. **Bill priority depends on the bill's name.** `inferKind` regexes decide the funding class (`plan.ts:51`), so renaming a bill can change its priority. The `priority` field only orders bills within a kind, and the UI and `billSchema` cannot edit it.
6. **Yearly and one-off incomes are never counted** (`plan.ts:304`). The schema has no month field for yearly income.
7. **Holidays can't be changed.** `loadPlanInput` never passes `settings`, so every user gets the five default holidays, the ₹2,000 buffer and the ₹3,000 floor.
8. **No invariant check in production.** `safeBuildPlan` never calls `checkInvariant`. Also, its regex `/null|undefined/` would reject any sentence containing a bill named something like "Nullah".
9. **The plan is computed several times per request.**
   - `buildNextSalaryPlan` calls `buildPlan` again (`next.ts:12`).
   - `buildPlan` can run `planCycle` three times.
   - `logEventAction` loads everything from the database and plans twice (`events.ts:16,26`).
10. **Auth gaps:**
    - No rate limiting on login or sign-up.
    - Sign-up reveals whether an email already has an account (`auth.ts:52`).
    - JWTs can't be revoked; logout only deletes the cookie.
    - A missing `SESSION_SECRET` makes `verifySessionToken` quietly log everyone out.
11. **Demo password is in the repo.** `Demo@1234` is in `scripts/create-demo.ts:13` and the README.
12. **Inconsistent route code.** `api/events/*` parse JSON themselves instead of using `readJson`/`toResponse` from `http.ts`.
13. **`readJson` accepts arrays as objects** (`http.ts:17`).
14. **Duplicated logic:**
    - The event-type list appears in `events.ts:4`, `engine/validate.ts:72`, `engine/types.ts:56` and the Prisma enum.
    - The `MONTHS` array is in `format.ts`, `format-ui.ts`, `settings/page.tsx` and `BillFrequencyFields.tsx`.
    - `formatDate` and `formatDayDate` overlap.
15. **Coupling:** `todayInIndia` lives in `plan-service.ts` and is imported by `settings-service.ts` and the settings page.
16. **Dead code:** `engine/index.ts` is never imported. `isWorkingDay` is only used inside `dates.ts`.
17. **Expired goals can't be edited** without moving the deadline, because `goalSchema` requires `deadline >= today` (`validation.ts:156`).
18. There are no TODO, FIXME or HACK comments (grep).

## 9. Draft CLAUDE.md (report only; I did not create the file)
```markdown
# Spendura (rebuild of Salary Day Autopilot)
Tells salaried users in India what is safe to spend until the next salary, with every decision in plain words.

## Stack (current repo)
Next.js 15 App Router, React 19, TypeScript strict, Tailwind 4, Prisma 6 + PostgreSQL, zod 4, jose JWT cookie, bcryptjs, Vitest 5.
Target: Expo React Native (Android) + TS API (Hono/Fastify) + Prisma + Clerk + Neon (Singapore); engine in packages/engine.

## Map
src/lib/engine/   pure money engine (no I/O). Tests in __tests__ (57).
src/lib/validation.ts  every zod schema
src/lib/plan-service.ts, settings-service.ts  DB access, all scoped by user id
src/app/api/**    JSON routes; src/app/actions/** server actions
prisma/           schema + 4 migrations

## Run
npm run dev | npm run typecheck | npm test (vitest run)

## Rules
- Every query includes userId from the session (never from the request). Update/delete with { id, userId }; missing = 404.
- Validate every input with zod; return firstErrorMessage() as a 400.
- Money is whole rupees as Int. No paise, no floats.
- Dates are "YYYY-MM-DD" in Asia/Kolkata; `today` is always passed into the engine.
- The engine stays pure: no Prisma, no env, no Date.now().
- Every plan step emits a plain-English Decision sentence; no percentages.

## Safety
- Do not run prisma migrate/db push/studio, seeds or resets, or connect to any DB, unless asked.
- Never open or print .env values.
- Read-only git unless asked; branch before committing.
```

## 10. What I could not verify
- **Whether the 57 tests pass, and whether typecheck passes.** I was told not to run them.
- **Runtime behaviour of risks 2 and 3.** I traced them in the code but did not run them.
- **Hermes support** for `Intl.DateTimeFormat` with a `timeZone` on Android. That needs a device test.
- **The real database:** its state, whether all 4 migrations have been applied, and the `.env` contents. I did not connect or open the file.
- **Deployment:** the README mentions Vercel, but there are no deploy files in the repo to confirm it.
- **What is inside `node_modules` and `.next`.** I skipped them.

I've kept the report here in the terminal because you asked for no file changes. If you want it as a shareable page, I can publish it, but that means writing one file in my scratch folder (outside the repo).
