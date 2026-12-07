# Report 039: A paused goal with a late salary

## Summary
A paused goal now frees its money after the salary-short cuts and before the late hold, so the hold never takes from it or names it. READ
The pause lines say how much went to bills ("Savings is paused. Its ₹5,000 went to bills due 10 Nov because your salary is late. ..."). READ
5 new tests (j to n) in late.test.ts. Before the change 4 failed and n passed. All 3 test files pass and typecheck is clean. READ

## Step 0 result
- Branch dev/engine, HEAD 3e22a30 (task 037). READ
- `git status`: only docs/PLAN.md, docs/PROJECT_STATE.md and docs/tasks/039 were changed, all from the 037 acceptance and the 039 approval in this session. READ
- `git fetch origin` ran. origin/main is at 359d54c. READ
- `git log` for plan.ts and late.test.ts: the last commits are tasks 037, 038 and 036. READ
- Task file line 11 now says 037 was committed in 3e22a30 (Shahid's note in the /do command). READ

## Files changed
- packages/engine/src/plan.ts: the pause block (bucket moves) now runs before the late hold; `fromSpending` is worked out after it. A new block after the hold splits the hold's spending money (old spending first, then paused goals' spending parts, bottom paused goal first) and builds the pause lines. READ
- packages/engine/src/__tests__/late.test.ts: new describe "Paused goal with a late salary", tests j, k, l, m, n, plus a `countedOnce` helper. READ
- CLAUDE.md: test count 143 changed to 148. READ
- docs/tasks/039-pause-with-late-salary.md: line 11 (037 committed in 3e22a30), and Status. READ

## Commands run
- `npx vitest run packages/engine/src/__tests__/late.test.ts`, before the code change: 4 failed (j, k, l, m), 13 passed. j: "expected 304000 to be 704000"; k and l: hold did not match 600000/600000; m: fromGoals listed 2 goals. READ
- After: late.test.ts 17 passed, plan.test.ts 73 passed, next.test.ts 13 passed. READ
- `npm run typecheck`: clean, no output. READ

## Done means
- New tests written first and seen failing: PASS. 4 of 5 failed. n passed before the change, because with ₹60,000 the old order already gave the same result (task file probe: "No contradiction"). READ
  - j: PASS. Laptop 704000; Savings 0/0; hold 500000/600000; spending 0; lateHold `{ fromSpending: 500000, fromGoals: [] }`; the exact single pause decision; Laptop line; hold line; `buildNextSalaryPlan` passes `checkInvariant`. READ
  - k: PASS. hold 600000/600000; spending 104000; lateHold `{ fromSpending: 600000, fromGoals: [] }`; hold line; 2 exact decisions (396000 to hold, 104000 to spending). READ
  - l: PASS. Same checks as k, through a shared helper. READ
  - m: PASS. Laptop 304000; hold 400000/600000; fromGoals Laptop 400000; spending 0; one pause line to goal:g1; Laptop line and hold line exact; no "Your split for" warning. READ
  - n: PASS. Laptop 800000; hold 600000/600000; spending 804000; one pause line to spending. READ
  - Every test, via `countedOnce`: one hold reserve sentence, with no "Savings" in it; `fromGoals` never lists s1; the goal:s1 decision amounts add up to 500000. READ
- Existing late, next and plan tests pass unchanged, 037 tests a to i included: PASS (73 and 13 passed; plan.test.ts was not edited). READ
- All plans are built through `fixtures.plan()`: PASS (j's `buildNextSalaryPlan` also runs `checkInvariant`). READ
- CLAUDE.md test count updated: PASS. 143 + 5 new `it` = 148, counted, not run. READ
- Verify commands: PASS, see Commands run. READ

## Found, not fixed
- The `countedOnce` check for "only the pause lines listed" relies on the exact `toEqual` on the goal:s1 decisions in each test; the helper itself only checks the sum. READ
- When several goals are paused and the hold uses their spending parts, the bottom paused goal gives first. No test has two paused goals with a late salary. INFERRED (none written; the task asked for none)
- `spendingBeforePauses` can include money left there by a split goal capped at its gap (the "more than it still needs" case). That money is counted as the paused goal's spending part, not as old spending, so it is used after the old spending. INFERRED (code reading)

## Could not verify
- Full suite not run (CLAUDE.md: ask first). Other test files (balance, rules, dates, format) do not use pauses or late holds. INFERRED
