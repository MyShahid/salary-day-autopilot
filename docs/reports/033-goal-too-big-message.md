# 033 report: Engine "goal too big" message (step 3, part 1)

## Summary
The plan now returns `goalTooBig` when goals need more a month than the salary leaves after bills and Emergency money. One message for all goals (option A), ₹0 floor on "left". Message only: no bucket, decision, safe to spend or status change.
6 new tests in plan.test.ts, written first and seen failing (3 of them), then all passing. Typecheck clean.

## Step 0 result
- Branch task/001-fill-claude-md (not main). READ
- Uncommitted before the run: docs/PLAN.md (7 Dec "Goal too big with several goals" line) and docs/PROJECT_STATE.md (Next step names task 033), plus the untracked task file. All belong to this task's planning, so not a stop. READ
- `git fetch origin` ran; origin/main tip 359d54c. READ
- Last commits on task files: 4c2ca0b (task 032), c9e3310 (031), 5456d6d (030). READ

## Files changed
- packages/engine/src/types.ts: optional `goalTooBig` on `Plan` (needed, left, goals with perMonth, text). READ
- packages/engine/src/plan.ts: works out `goalTooBig` from the same `billsPerMonth`, `goalMoney` and `settings.emergencyBuffer` as the normal day; spread into the return. READ
- packages/engine/src/__tests__/plan.test.ts: new describe "Goal too big", tests a to f. READ
- CLAUDE.md: test count 114 to 120. READ
- docs/tasks/033-goal-too-big-message.md: Status done-pending-audit. READ

## Commands run
- `npx vitest run packages/engine/src/__tests__/plan.test.ts` (before code): `Tests 3 failed | 49 passed (52)`; failing: a, b, d. Tests c, e, f passed already because `goalTooBig` was undefined (they check absence). READ
- `npx vitest run packages/engine/src/__tests__/plan.test.ts` (after): `Tests 52 passed (52)`. READ
- `npx vitest run packages/engine/src/__tests__/late.test.ts`: `Tests 11 passed (11)`. READ
- `npx vitest run packages/engine/src/__tests__/next.test.ts`: `Tests 12 passed (12)`. READ
- `npm run typecheck`: `tsc --noEmit`, no errors. READ

## Done means
- Arjun's plain month on NOV_10: needed 960000, left 760000, one goal Laptop, single-goal text, no `goalSuggestion`: PASS (test a). READ
- Two goals, ₹45,000: one `goalTooBig`, needed 1460000, left 760000, both listed, one text: PASS (test b). Order is Laptop then Savings, see Found, not fixed. READ
- Goals that fit (₹70,000, Savings + Laptop): no `goalTooBig`: PASS (test c). READ
- Bills alone above salary (₹30,000): left 0, text says "only ₹0 is left", no minus sign: PASS (test d). READ
- No goals: no `goalTooBig`: PASS (test e). READ
- Extra: equal is not too big (₹47,000, left exactly ₹9,600): PASS (test f). READ
- No bucket, decision, safe to spend or status changes; existing tests unchanged and passing: PASS. New code only reads values and sets a new field; all 46 earlier plan tests, late and next tests pass with no edits to them. READ
- Verify commands as listed: PASS (above). READ

## Found, not fixed
- Goal order in the two-goal text: `goalBuckets` puts dated goals first, then monthly (plan.ts:421-441), so the text reads "(Laptop ₹9,600, Savings ₹5,000)". The PLAN.md 7 Dec example reads "(Savings ₹5,000, Laptop ₹9,600)". Task said to follow the real plan order. Shahid may want the PLAN example updated. READ
- Single-goal text says "Lower the goal or move its date" even when the one goal is a monthly saving goal (no date), e.g. only Savings ₹5,000 too big. Wording choice for Shahid. INFERRED
- `buildNextSalaryPlan` uses `planCycle` too, so the next salary plan will also carry `goalTooBig`. Not tested in this task. INFERRED
- `goalTooBig` can show together with status "short" (both happen when the salary is low). Fine by the task, but Home will need to pick which to show first. INFERRED

## Could not verify
- Full suite not run (CLAUDE.md: ask first). Other 4 test files were not run. INFERRED risk low: they do not import the new field.
- How the app will show the message: out of scope.
