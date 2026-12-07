# 034 report: the user's goal order rules the list and who gives money first

## Summary
- Goals take an optional `priority` (1 is the top). The engine sorts `goalBuckets` once by it (stable, unset after set, default order kept), so listing, funding, salary-short cuts, late hold, expense draw, tight suggestion and goalTooBig all follow it. READ
- Bad priority (not a whole number 1 or more) is ignored with a warning. Unset gives today's results. READ
- 7 new tests, written first (5 seen failing), all 4 test files pass, typecheck clean. READ

## Step 0 result
- Branch `task/001-fill-claude-md`, 15 commits ahead of its origin. READ
- Uncommitted before start: docs/PLAN.md, docs/PROJECT_STATE.md (task 034 approval notes and input-shape decisions) and untracked docs/tasks/034-user-goal-order.md. All from this task's approval, so not stopped. READ
- `git fetch origin` clean. origin/main top is 359d54c (merge of tasks 001 to 018). READ
- Last commits on the touched engine files: 12ce1a7 (task 033), 4c2ca0b (032), c9e3310 (031). READ

## Files changed
- packages/engine/src/types.ts: `priority?: number | null` on `EngineGoal` with doc; `goalSuggestion` doc now "bottom goal first, in the user's goal order". READ
- packages/engine/src/validate.ts: `priority: number | null` on `CleanGoal`; goal parsing reads it for both monthly and dated goals, warns on a bad value. READ
- packages/engine/src/plan.ts: goal buckets carry the user order in `Work.priority` (unset = Infinity); `goalBuckets` stable-sorted by it; comments at the goal order, late hold and tight suggestion updated to the new rule. READ
- packages/engine/src/__tests__/plan.test.ts: tight g, h; goal too big g, h, i, j. READ
- packages/engine/src/__tests__/late.test.ts: one late-hold test with Savings 1, Laptop 2. READ
- CLAUDE.md: test count 120 to 127. READ

## Commands run
- `npx vitest run plan.test.ts late.test.ts` before the code change: `Tests 5 failed | 65 passed (70)`. Failing: late "user order Savings 1, Laptop 2", tight g, goal too big g, h, j. Tight h and goal too big i passed already (they expect today's order). READ
- After: `plan.test.ts` 58 passed; `late.test.ts` 12 passed; `next.test.ts` 12 passed; `balance.test.ts` 10 passed. READ
- `npm run typecheck`: `tsc --noEmit`, no errors. READ
- Total tests now 120 + 7 = 127 (INFERRED from the 120 in CLAUDE.md plus 7 added; full suite not run).

## Done means
- Default, no priority = today: PASS. All existing tests in the 4 files pass unchanged (only new tests added). READ
- Goal too big, Savings 1, Laptop 2 at ₹45,000: PASS. Goals Savings then Laptop, text "(Savings ₹5,000, Laptop ₹9,600)" (goal too big g). Also checks goalStatus and goal bucket order. READ
- Tight, test b with Savings 1, Laptop 2: PASS. `cuts` only Laptop ₹7,839, text "Put ₹7,839 less into Laptop? The ₹7,839 is spread over the months left.", safeToSpendAfter 29033 (tight g). READ
- Tight, test b with Laptop 1, Savings 2: PASS. `goalSuggestion` equals the no-priority result: Savings ₹5,000, Laptop ₹2,839 (tight h). READ
- Late hold with Savings 1, Laptop 2: PASS. On time Savings ₹5,000, Laptop ₹7,040; late Savings ₹5,000, Laptop ₹3,040, `lateHold.fromGoals` = Laptop ₹4,000; hold sentence names the Laptop goal; next plan passes `checkInvariant` (late test). READ
- Only one goal has a priority: PASS. Trip priority 2 with Savings and Laptop unset: Trip, Laptop, Savings, no order warning (goal too big h). READ
- Bad priority (0, -1, 1.5, "x", NaN): PASS. Default order, buckets equal to no-priority, exactly one extra warning `The order for "Savings" was not a whole number from 1 up, so it was ignored.`; null gives no warning (goal too big j). READ
- Same priority keeps default order: PASS (goal too big i). READ
- Bucket amounts with no priority unchanged everywhere: PASS for the 4 files run. Other 3 files (dates, format, rules) not run (INFERRED unaffected: goal code is only in plan.ts and validate.ts).
- Verify commands: PASS, all four test files and typecheck. READ

## Found, not fixed
- A goal that is skipped (bad amount or no deadline) but also has a bad priority gets the order warning too, so two warnings for one skipped goal. READ (the priority check runs before the skip checks in validate.ts).
- Goal buckets in `plan.buckets` and `goalStatus` now come out in the user's order. Intended by "rules everything", but apps/mobile may assume the old order once it reads the engine. INFERRED.
- next.ts: the next-cycle plan keeps the order because `prepareNextCycle` spreads clean goals (priority included) into `nextInput` (plan.ts:153). READ. No next.ts change made.

## Could not verify
- Full suite (dates, format, rules test files) not run, per rules.
- Behaviour on Hermes not checked; no new Intl or platform calls added. INFERRED no risk.
