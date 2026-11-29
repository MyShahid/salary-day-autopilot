# 020: Engine paise, part 2: engine money in whole paise, all tests moved
Type: implementation
Goal: Make the engine take and return all money as whole paise (Int): defaults, warnings and every sentence use the paise formatter, and all 5 old engine test files plus fixtures.ts move to paise, with the new tests failing first.

Context facts:
- Paise decision (Shahid, 26 Nov): money is exact to the paisa everywhere, stored and calculated as whole paise (Int, never floats) in DB, API and engine. Needs an engine task where all money fields and all 57 tests move to paise, tests first. Display: paise only when not .00 (₹500.37, ₹640). READ (docs/PLAN.md section 6, "Paise")
- Big Safe to spend number shows whole rupees rounded down; rows and entries show exact paise. READ (docs/PLAN.md section 6). The engine keeps `safeToSpendToday` in paise; rounding down for the big number is a display job (`floorToRupees`, task 019). INFERRED
- Task order (Shahid, 29 Nov): 019 paise formatter (accepted), then this task, then one engine rules task (no spending floor, tight rule, payday the working day before, "Emergency money" wording), then the engine in the app. READ (docs/PLAN.md section 6, "Task order, decided")
- Old web app may break (Shahid, 29 Nov: "old wala, we can remove, just what we are building currently needs to work"). Only apps/mobile and the engine must work; engine tests stay working. READ (docs/PLAN.md section 6)
- Task 019 added to src/lib/engine/format.ts: `formatPaise(paise)` (rounds to the nearest paisa, Indian grouping, ".PP" only when not 00, "-" for negative) and `floorToRupees(paise)`. `formatRupees` is unchanged and still used by the web app (28 places in src). READ (format.ts, task 019)
- Unit-sensitive places in the engine (READ, grep 29 Nov):
  - validate.ts:8-9 `DEFAULT_EMERGENCY_BUFFER = 2000`, `DEFAULT_SPENDING_FLOOR = 3000` (rupees). In paise: 200000 and 300000. Do not remove the floor; that is the rules task.
  - validate.ts:2 imports `formatRupees`; validate.ts:77 comment "A whole, non-negative number of rupees"; validate.ts:84 and 89 warnings use formatRupees; line 89 says "amounts are whole rupees". Line 87-90 rounds non-integers with Math.round (now rounds to the nearest paisa).
  - plan.ts:12 and next.ts:2 import `formatRupees as rs`. plan.ts has 48 `rs(` calls, next.ts 2 (lines 45, 52). Switching the import to `formatPaise as rs` changes every sentence at once.
  - Rounding in paise gives finer results, so some expected numbers are not just old value x 100: plan.ts:141 leave cut `Math.round(salary * leaveDays / 30)`, plan.ts:373 yearly `Math.ceil(remaining / monthsLeft)`, plan.ts:380 living `Math.ceil(amount * livingDays / cycleDays)`, plan.ts:426 goal `Math.ceil(remaining / monthsLeft)`, plan.ts:608 safe today `Math.floor(spending.left / daysLeft)`. Work each expected value out again from the paise inputs, do not just append 00.
  - types.ts:4 comment "All money is whole rupees." invariant.ts:8, 11, 18, 22 say rupees (the check itself is `Number.isSafeInteger(n) && n >= 0`, unit free).
  - dates.ts has no money. INFERRED from grep (no rs, no amounts).
- Tests: src/lib/engine/__tests__/ has balance.test.ts (143 lines), dates.test.ts (74), late.test.ts (71), next.test.ts (156), plan.test.ts (353), format.test.ts (77, task 019, already paise), fixtures.ts (31). READ (wc)
- fixtures.ts:1 imports `buildSampleData` from `../../sample-data` (a Prisma type, CLAUDE.md gotcha). `arjun()` copies sample data rows straight in; sample-data.ts amounts are rupees (salary 45000, Rent 15000, Bike EMI 6000, Money sent home 5000, Phone and internet 1000, Groceries and commute 8000, Credit card 0, Bike insurance 4800 yearly due Feb, Roommate share 3000, goal target 60000 saved 12000). `ev(type, amount, date, note)` builds events. READ (fixtures.ts, sample-data.ts:17-40)
- Fixtures plan: `arjun()` converts every money field of the sample data to paise (x 100: salaryAmount, currentBalance, bill amount, setAsideSoFar if present, income amount, goal targetAmount, savedAmount, monthly amount fields). Do not change sample-data.ts (web app sign-up uses it). Keep the Prisma import (moving tests to packages/engine is its own task). INFERRED plan
- dates.test.ts:67-74 tests `formatRupees`; keep those (formatRupees stays). READ
- `fixtures.plan()` runs `checkInvariant` on every plan, so invariant stays checked. READ (fixtures.ts:22-26)
- Why one task with about 11 files: engine source and tests must change together, or the suite stays red between tasks. Most test edits are mechanical. INFERRED

What to build:
1. Tests first: move fixtures.ts and the 5 old test files to paise (inputs x 100, expected numbers worked out again, expected sentences in formatPaise style, e.g. "₹15,000" stays "₹15,000", a leave cut like ₹966.67 shows paise). Add at least these new cases:
   - a paise input shows paise in a sentence (e.g. a bill of 70682 gives "₹706.82" in its decision sentence).
   - default emergency buffer is 200000 paise when none is given.
   - a non-integer amount is rounded to the nearest paisa with the warning text in paise.
   Run them once and paste the failing output.
2. Engine: validate.ts defaults and warnings to paise (warning says "amounts are whole paise"), plan.ts and next.ts import `formatPaise as rs`, comments in types.ts, invariant.ts and validate.ts say paise. No other logic change.
3. Report lists every expected value that is not old x 100, with the reason (which rounding line).

Files likely touched:
- src/lib/engine/validate.ts
- src/lib/engine/plan.ts (import line, comments only)
- src/lib/engine/next.ts (import line)
- src/lib/engine/types.ts (comment)
- src/lib/engine/invariant.ts (comments, message text)
- src/lib/engine/__tests__/fixtures.ts
- src/lib/engine/__tests__/balance.test.ts, dates.test.ts, late.test.ts, next.test.ts, plan.test.ts
- docs/reports/020-engine-paise-money.md (new)

Done means:
- New and moved tests run once failing before the engine change; failing output pasted in the report.
- All engine tests pass after: each of the 6 test files run one by one.
- `git diff` on plan.ts and next.ts shows only the import line and comments.
- No allocation logic changed (no change to the Math lines listed above).
- sample-data.ts, format.ts, web app files and apps/ unchanged.
- Verify with: `npx vitest run src/lib/engine/__tests__/plan.test.ts`, then the same for balance, late, next, dates and format test files, and `npm run typecheck`.

Out of scope:
- Removing the spending floor, tight rule, payday before, "Emergency money" wording (rules task).
- Web app callers, plan-service.ts, sample-data.ts, DB columns, migrations.
- apps/mobile money.ts, paise on screen, style-basics.md.
- Moving tests to packages/engine, fixing the fixtures Prisma import.
- Full test suite run (`npm test`).

Safety notes: Engine change with tests first (CLAUDE.md). No DB, no migration, no seed, no secrets. The old web app will show amounts 100x too big after this (it passes rupee DB rows into the engine); accepted by Shahid 29 Nov.
Status: accepted
