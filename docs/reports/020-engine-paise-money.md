# 020 report: Engine paise, part 2: engine money in whole paise, all tests moved

## Summary
The engine now takes and returns all money as whole paise: defaults are 200000 / 300000, warnings and every sentence use `formatPaise`.
fixtures.ts and 4 old test files moved to paise (dates.test.ts had no engine money to move), 4 new cases added, all failed first.
All 6 engine test files pass one by one (79 tests), typecheck clean. plan.ts and next.ts diffs are the import line only.

## Step 0 result
- Branch `task/001-fill-claude-md`, 1 commit ahead of its origin branch. READ (git status)
- `git fetch origin` ran with no errors; origin/main top is `359d54c Merge branch 'task/001-fill-claude-md'`. READ
- Uncommitted before start: docs/PLAN.md (29 Nov "web app scrapped" decision), docs/PROJECT_STATE.md (task 020 proposed), untracked task file 020. All are planning for this task. READ (git diff)
- `apps/mobile/src/uniwind-types.d.ts` shows as modified but `git diff` has no content lines, only a LF/CRLF warning. Not from this task, not touched by it. READ
- Engine history: last engine commit is `6ecbc6a` (task 019). READ (git log -- src/lib/engine)

## Files changed
- src/lib/engine/__tests__/fixtures.ts: `arjun()` multiplies every money field of the sample data by 100 (salaryAmount, currentBalance, bill amount, income amount, goal targetAmount and savedAmount). Prisma import kept. READ
- src/lib/engine/__tests__/plan.test.ts: all money to paise, values worked out again, new "Money in paise" describe (3 cases), insurance rounding case now checks the paise sentence, negative-balance warning checked exactly. READ
- src/lib/engine/__tests__/balance.test.ts: all money to paise, values worked out again. READ
- src/lib/engine/__tests__/late.test.ts: all money to paise, values worked out again. READ
- src/lib/engine/__tests__/next.test.ts: all money to paise, values worked out again, 1 leave day case now checks "₹1,500.03 less". READ
- src/lib/engine/validate.ts: import `formatPaise`; defaults 200000 and 300000; doc comment and both warnings in paise ("amounts are whole paise"). READ
- src/lib/engine/plan.ts: import line only (`formatPaise as rs`). READ (git diff -U0)
- src/lib/engine/next.ts: import line only (`formatPaise as rs`). READ
- src/lib/engine/types.ts: comment "All money is whole paise (₹1 = 100)." READ
- src/lib/engine/invariant.ts: comments, local helper renamed `rupees` to `paise` (same check `Number.isSafeInteger(n) && n >= 0`), message "whole, non-negative paise". READ
- docs/reports/020-engine-paise-money.md: this report.
- dates.test.ts: not changed. Its only money test is `formatRupees`, which the task says to keep. READ

## New cases (task step 1)
- plan.test.ts "a paise amount shows paise in its decision sentence": Phone and internet 70682 gives "Set aside ₹706.82 for Phone and internet, due 10 Nov." READ
- plan.test.ts "the emergency buffer is ₹2,000 (200000 paise) when none is given": buffer target 200000, sentence "Kept ₹2,000 as your emergency buffer." READ
- plan.test.ts "a non-integer amount is rounded to the nearest paisa": 70682.4 gives target 70682 and the warning `The amount for "Phone and internet" was rounded to ₹706.82; amounts are whole paise.` READ
- next.test.ts 1 leave day: salary 4500100 gives leaveCut 150003 and "Your salary will be ₹1,500.03 less". READ
- Also: the invalid-inputs test now checks "Your current balance can't be negative (got -₹500)." exactly (input -50000). READ

## Commands run
Before the engine change (tests moved, engine still rupees):
```
npx vitest run src/lib/engine/__tests__/plan.test.ts     Tests 18 failed | 9 passed (27)
  × a paise amount shows paise in its decision sentence
    Expected: "Set aside ₹706.82 for Phone and internet, due 10 Nov."
    Received: "Set aside ₹70,682 for Phone and internet, due 10 Nov."
  × the emergency buffer is ₹2,000 (200000 paise) when none is given
    AssertionError: expected 2000 to be 200000
  × a non-integer amount is rounded to the nearest paisa, with the warning in paise
    AssertionError: expected [ Array(1) ] to include 'The amount for "Phone and internet" w…'
  × ₹12,000 emergency ...  Expected: "Short by ₹3,200"  Received: "Short by ₹3,20,000"
  × rounds up to the paisa ...  Expected: "Set aside ₹1,666.67 towards Bike insurance (₹5,000 ..."
                                Received: "Set aside ₹1,66,667 towards Bike insurance (₹5,00,000 ..."
  (plus 13 more, all from rupee defaults or rupee sentences)
npx vitest run src/lib/engine/__tests__/balance.test.ts  Tests 2 failed | 8 passed (10)
npx vitest run src/lib/engine/__tests__/late.test.ts     Tests 4 failed (4)
  × removes the held money ...  AssertionError: expected 11333 to be 33333
npx vitest run src/lib/engine/__tests__/next.test.ts     Tests 7 failed | 3 passed (10)
  × 1 leave day ...  Expected: "Your salary will be ₹1,500.03 less"
                     Received: "Your salary will be ₹1,50,003 less because of 1 unpaid leave day, ..."
  × nothing spare this month ...  Received: "₹6,00,000 due on 10 Nov but salary comes 12 Nov. You'll be ₹6,00,000 short for 2 days."
npx vitest run src/lib/engine/__tests__/dates.test.ts    Tests 11 passed (11)
npx vitest run src/lib/engine/__tests__/format.test.ts   Tests 17 passed (17)
```
After the engine change:
```
plan.test.ts     Tests 27 passed (27)
balance.test.ts  Tests 10 passed (10)
late.test.ts     Tests 4 passed (4)
next.test.ts     Tests 10 passed (10)
dates.test.ts    Tests 11 passed (11)
format.test.ts   Tests 17 passed (17)
npm run typecheck   tsc --noEmit, exit 0
```
READ (all outputs above)

## Expected values that are not old x 100 (task step 3)
| Test | Old (rupees) | New (paise) | Rounding line |
|---|---|---|---|
| plan: normal month safeToSpendToday | 111 | 11111 | plan.ts:608 floor(300000 / 27) |
| plan: insurance 5000 over 3 paydays | 1667 | 166667 | plan.ts:373 ceil(500000 / 3) |
| plan: invalid inputs "Weird" 99.6 | 100 | 10000 (input 9999.6) | validate.ts Math.round (input chosen to keep the rounding warning) |
| balance: Groceries 9 of 33 days | 2182 | 218182 | plan.ts:380 ceil(800000 × 9 / 33) |
| balance: shortfall ₹20,000 case | 4142 | 414182 ("₹4,141.82") | sum of the Groceries line above |
| balance: ₹40,000 case spending | 5858 | 585818 | follows Groceries (plan.ts:380) |
| balance: ₹40,000 case safeToSpendToday | 650 | 65090 | plan.ts:608 floor(585818 / 9) |
| balance: insurance 13 paydays | 370 | 36924 | plan.ts:373 ceil(480000 / 13) |
| late: on-time safeToSpendToday (2 tests) | 333 | 33333 | plan.ts:608 floor(300000 / 9) |
| late: spending without hold | 25858 | 2585818 | follows Groceries (plan.ts:380) |
| late: spending with hold | 19858 | 1985818 | follows Groceries (plan.ts:380) |
| late: safeToSpendToday without / with hold | 2873 / 2206 | 287313 / 220646 | plan.ts:608 |
| late: buffer spent on phone repair | 142 | 14182 | follows Groceries (plan.ts:380) |
| next: Arjun next cycle safeToSpendToday | 96 | 9677 | plan.ts:608 floor(300000 / 31) |
| next: 1 leave day leaveCut (salary 45001 to 4500100) | 1500 | 150003 | plan.ts:141 round(4500100 / 30) |
| next: fully paid late salary carryIn | 1858 | 185818 | follows Groceries (plan.ts:380) |
| next: short by ₹4,142, carryIn / carry bucket / decision | -4142 / 4142 | -414182 / 414182 ("₹4,141.82") | follows Groceries (plan.ts:380) |
| next: next plan spending after carry | 2898 | 289818 | follows Groceries (plan.ts:380) |
| plan invariant message | "44000 ... 45000" | "4400000 ... 4500000" | x 100, listed because it is message text |

All other expected numbers are exactly old x 100. READ (worked out by hand from the paise inputs, then confirmed by the passing run)
The goal line plan.ts:426 gave no non-x100 value in these fixtures (48000/5, 44200/4, 5000/5 all divide evenly). READ

## Done means
- New and moved tests fail before the engine change, output pasted: PASS. See "Commands run" above (plan 18, balance 2, late 4, next 7 failed). READ
- All engine tests pass after, each of the 6 files run one by one: PASS. 27 + 10 + 4 + 10 + 11 + 17 = 79 passed. READ
- `git diff` on plan.ts and next.ts shows only the import line and comments: PASS. Each has one changed line, the import. READ (git diff -U0)
- No allocation logic changed (no change to the Math lines listed): PASS. plan.ts has no other diff lines; validate.ts Math.round line unchanged (only the warning text below it). READ
- sample-data.ts, format.ts, web app files and apps/ unchanged: PASS. `git diff --stat` on sample-data.ts, format.ts, src/app, apps/ shows no content changes; apps/mobile/src/uniwind-types.d.ts was already listed as modified before this task and has no content diff. READ
- Verify commands (6 vitest files, `npm run typecheck`): PASS, typecheck exit 0. READ

## Found, not fixed
- The old web app (src/lib/plan-service.ts:64, 79, 82) still passes rupee DB rows to `safeBuildPlan` and `safeBuildNextSalaryPlan`, so it will now show the buffer and floor as ₹20 / ₹30 against rupee data and every sentence 100x off. Accepted by Shahid 29 Nov (task Safety notes). READ (grep), effect INFERRED
- `formatRupees` is no longer used by the engine itself; still used by the web app and dates.test.ts. READ (grep)
- next.test.ts first test comment "Saved 12,000 + this cycle's 3,800 = 15,800; 44,200 to go" and plan.test.ts "Emergency" comment are still in rupees as words; they read as rupee explanations, left as is. READ
- Test names like "every decision is a plain rupee sentence" kept as is (they check for ₹). READ

## Could not verify
- Full suite (`npm test`) not run, per task and CLAUDE.md. Only the 6 engine files were run.
- Web app behaviour after this change was not run or checked (out of scope).
