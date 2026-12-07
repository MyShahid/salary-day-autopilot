# Report 030: Engine: tight-month suggestion to put less into goals (part 1, suggest only)

## Summary
- `Plan.goalSuggestion` added: when Tight and a normal day is above ₹0, the engine suggests how much less to put into goals (monthly first, then dated, latest deadline first) to reach half a normal day, rounded up to whole rupees. READ
- Suggest only: no bucket, decision, status, headline or goalStatus changes. 6 new plan tests (failed first), 1 new late-hold test (passed first). READ
- All 7 engine test files pass one by one (105 tests), typecheck clean. READ

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ
- Uncommitted before start: docs/PLAN.md, docs/PROJECT_STATE.md, untracked task file 030. All are the planning of task 030 itself (PLAN 6 Dec decisions, STATE "030 planned"), so not unrelated. READ
- `git fetch origin` ran; origin/main last commit 359d54c. Last engine commit 49bad87 (task 029). READ
- Task Status was "approved". READ

## Files changed
- packages/engine/src/types.ts: `Plan.goalSuggestion?` field with doc comment. READ
- packages/engine/src/plan.ts: `deadline` carried on dated goal buckets (internal `Work.goal`); suggestion block after headline; field added to the returned plan like `lateHold`. READ
- packages/engine/src/__tests__/plan.test.ts: new describe "Tight month goal suggestion", tests a to f (appended, no existing test edited). READ
- packages/engine/src/__tests__/late.test.ts: new describe "Late salary hold with a monthly saving goal", 1 test (appended). READ
- CLAUDE.md: test count 98 to 105. READ
- docs/tasks/030-tight-month-goal-suggestion.md: Status set to done-pending-audit. READ

## Commands run
- `npx vitest run packages/engine/src/__tests__/plan.test.ts` before the code change: `Tests 4 failed | 35 passed (39)`. Failed: a, b, e, f, each `AssertionError: expected undefined to deeply equal { amount: ... }` (or `expected undefined to be 17900` for f). Every precondition in them (status, safeToSpendToday, bucket numbers) passed before the failing `goalSuggestion` line. c and d passed before: they assert the field is absent, which it was. READ
- Same command after: `Tests 39 passed (39)`. READ
- `npx vitest run packages/engine/src/__tests__/late.test.ts`: `Tests 10 passed (10)`. The new test passed on its first run (test only, no logic change, as the task allowed). READ
- balance `10 passed`, dates `11 passed`, format `17 passed`, next `11 passed`, rules `7 passed`. READ
- `npm run typecheck`: `tsc --noEmit`, no errors. READ
- `git diff packages/engine/src/__tests__ | grep "^-"`: no removed lines, so no existing test edited. READ

## Done means
- New plan.test.ts tests fail before, pass after: PASS (a, b, e, f failed before; c, d assert absence so passed before; all 6 pass after; output above). READ
- No existing test edited: PASS (diff only adds lines to test files). READ
- `Plan.goalSuggestion` exists and is set only when Tight with line > 0 and need > 0: PASS (types.ts field; plan.ts sets it only under `status === "tight" && line > 0`, `tightNeed > 0` and a cut above ₹0; tests c, d show absence for okay, short and normalDay 0). READ
- No bucket, decision, status or headline changes for any existing test: PASS (all previously existing tests pass unchanged; test a also checks buckets, headline, goalStatus and the Savings decision sentence stay as planned). READ
- late.test.ts has the monthly-goal hold test: PASS (Savings gives ₹4,000, Laptop keeps ₹8,000, `lateHold.fromGoals` is Savings only). READ
- Verify commands: PASS, all run as listed. READ

## Numbers in the tests (Arjun, 10 Nov, 27 days left, 31-day cycle)
- a/f: salary ₹43,500, Savings ₹5,000: spending ₹300, normal day ₹35.48, line ₹17.74, need ₹178.98, suggestion ₹179, after ₹17.74 a day. READ (test passes)
- b: salary ₹70,000, Laptop ₹9,600 + Savings ₹5,000, ₹17,200 expense on 9 Nov: line ₹290.32, need ₹7,838.64, suggestion ₹7,839 = ₹5,000 Savings + ₹2,839 Laptop. READ
- e: iPhone ₹8,000 by 7 Dec (1 payday left), salary ₹60,000, ₹13,800 expense: suggestion ₹6,358, text "You'll be ₹6,358 short on 7 Dec." READ

## Found, not fixed
- A dated goal whose deadline is already past has `monthsLeft` 0, so it gets the "You'll be ₹X short on [past date]" text. No test covers that case. INFERRED from plan.ts (`monthsLeft <= 1` check).
- The "short on [date]" amount is the cut amount. It does not check whether the goal would still have reached its target anyway (e.g. money already saved above the need). INFERRED.
- `buildNextSalaryPlan` plans the next cycle through `planCycle`, so the next plan can also carry a `goalSuggestion`. Not tested, not asked for. INFERRED.
- Task context line numbers were a little off: `b.left` is set at plan.ts:652 (task said 648). No effect. READ

## Could not verify
- Nothing in apps/mobile reads `goalSuggestion` yet, so no phone check (out of scope). READ
- The full suite (`npm test`) was not run, per CLAUDE.md; each of the 7 files was run one by one. READ
