# 037 report: Pause frees the real money, and the Custom split

## Summary
A paused monthly goal is now funded as normal, then gives up only what it really had (₹3,000, not ₹5,000). READ (tests a, e)
The user can send that money to spending money and goals with a Custom split; the engine caps, trims and warns as the task rules say. READ (tests g, h)
5 new tests, test a changed; plan, next and late test files pass; typecheck clean. READ

## Step 0 result
- `git status`: only `?? docs/tasks/037-pause-real-amount-custom-split.md` (this task's file). READ
- Branch dev/engine, HEAD fda7160 (task 038). `git fetch origin` ran with no output; origin/main tip 359d54c. READ
- Last commits on task files: fda7160 (038), e8f2b53 (036), f687d7d (035). READ
- Task file says the probe ran at HEAD 104b6f4; that hash is not in `git log --all`. The probe numbers held at fda7160 (tests pass with them). READ

## Files changed
- packages/engine/src/types.ts: optional `split` on each `goalPauses` entry, with the doc comment. READ
- packages/engine/src/validate.ts: `split` cleaned per pause (bad split dropped with warning, same goal added, missing goals = empty, duplicate pause keeps the first). READ
- packages/engine/src/plan.ts: paused goal keeps its normal target; new "Paused goals" step after the late hold, before goalCuts; pause decisions per destination. READ
- packages/engine/src/__tests__/plan.test.ts: test a changed, tests e, f, g, h, i added. READ
- CLAUDE.md: test count 138 to 143. READ
- docs/tasks/037-pause-real-amount-custom-split.md: Status done-pending-audit. READ

## Commands run
- `npx vitest run packages/engine/src/__tests__/plan.test.ts` (before code): `Tests 6 failed | 67 passed (73)`; failed a, e, f, g, h, i. READ
- `npx vitest run packages/engine/src/__tests__/plan.test.ts` (after): `Tests 73 passed (73)`. READ
- `npx vitest run packages/engine/src/__tests__/next.test.ts`: `Tests 13 passed (13)`. READ
- `npx vitest run packages/engine/src/__tests__/late.test.ts`: `Tests 12 passed (12)`. READ
- `npm run typecheck`: `tsc --noEmit`, no errors. READ
- Test count: grep of `it(` lines per file (10+11+17+12+13+71+7 = 141) plus one `it.each` with 2 cases in plan.test.ts = 143. Full suite not run. READ

## Done means
- Tests written first and seen failing: PASS. 6 failing (a changed, e, f, g, h, i) before any code edit. READ
  - a: salary 4120000, amount 300000, "...so ₹3,000 stays in spending money. It starts again on 7 Dec.": PASS. READ
  - e: salary 4500000, one decision 500000, "...so ₹5,000 stays...": PASS. READ
  - f: S1, L2, 4500000, Laptop stays 180000, spending +500000: PASS. READ
  - g: split 200000 + Laptop 100000 (two decisions, no warning) and split 0 + Laptop 300000 (one full goal line, no warning): PASS. READ
  - h: less freed, freed less than goal parts (Trip cut first, Laptop 200000, Trip 50000), more freed, more than the gap (Laptop to 960000, spending +400000, no "was for" warning), bad splits (unknown goal, paused goal itself, spending -100): PASS. READ
  - i: salary 3820000, no pause decision, "paused this month": PASS. READ
- b, c, d and next.test.ts pause test pass unchanged: PASS (not edited, all pass). READ
- All plan tests go through `fixtures.plan()`: PASS. New tests call `plan()` from fixtures only. READ
- CLAUDE.md test count updated: PASS (143). READ
- Verify commands: PASS, output above. READ

## Found, not fixed
- A paused goal now gets money in the baseline, so a late-salary hold can take from it before the pause step (rule 3 asks for this). The hold sentence then names the paused goal ("...from your Savings goal") and `lateHold.fromGoals` lists it. No test covers a pause plus a late hold. INFERRED (from code order)
- A non-array `goals` inside a split (for example a string) is treated as a bad split. The task only says missing `goals` is an empty list. INFERRED (my reading of rule 2)
- A split for a goal that is also paused is capped to 0 (gap 0) with the "more than it still needs" warning, not the "skipped" warning. The task names only "the paused goal itself" as bad. READ (code), not tested.
- Task file probe hash 104b6f4 does not exist in this repo. READ

## Could not verify
- Full suite (not run, per rules). Test count is from grep, not a run. READ
- On a phone: nothing in apps/mobile uses the engine yet. READ (CLAUDE.md Gotchas)
