# 036 report: Pause a monthly goal this cycle (step 3d, part 1)

## Summary
New input `goalPauses` pauses a monthly goal for one cycle: target and planned 0, money stays in spending money, out of "goal too big" and the normal day. READ
One "cut" decision per paused goal, goalStatus "paused this month", validation with the 3 warnings. READ
Sentence uses the real payday `cycle.end` (7 Dec), not the "6 Dec" in the task's example text. READ

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ
- Uncommitted before start: docs/PLAN.md (task 036 "Pause input decided" line), docs/PROJECT_STATE.md (Next step: task 036), untracked task file 036. All belong to this task's planning, so the run went ahead. READ
- `git fetch origin` ran; origin/main top is 359d54c. Last commit on the task files is 7f82702 (task 035). READ

## Files changed
- packages/engine/src/types.ts: `goalPauses?` on EngineProfile with doc comment. READ
- packages/engine/src/validate.ts: `goalPauses` on CleanInput profile, cleaned after goalCuts, 3 skip warnings, duplicate kept once, returned in profile. READ
- packages/engine/src/plan.ts: paused monthly goal gets target 0 (`paused` set), pause decision in the reserve loop, goalStatus `onTrack: true`, text "paused this month". READ
- packages/engine/src/__tests__/plan.test.ts: new describe "Pause a monthly goal", tests a to d. READ
- packages/engine/src/__tests__/next.test.ts: new test "a pause for this cycle does not carry into the next cycle". READ
- CLAUDE.md: test count 129 to 134. READ
- docs/tasks/036-pause-monthly-goal.md: Status done-pending-audit. READ

## Commands run
- Before code: `npx vitest run plan.test.ts next.test.ts`: `Tests 4 failed | 73 passed (77)`. Failing: plan a, c, d and the next.test pause test. Plan b passed before the change (a pause for another cycle was already a no-op, since nothing read `goalPauses`). READ
- `npx vitest run packages/engine/src/__tests__/plan.test.ts`: `Tests 64 passed (64)`. READ
- `npx vitest run packages/engine/src/__tests__/next.test.ts`: `Tests 13 passed (13)`. READ
- `npx vitest run packages/engine/src/__tests__/late.test.ts`: `Tests 12 passed (12)`. READ
- `npm run typecheck`: `tsc --noEmit`, no errors printed. READ

## Done means
- New tests first, seen failing: PASS, 4 of 5 failed first (b passed before, see above). READ
- a. Savings planned 0, spending planned = before spending + before Savings, goalTooBig undefined, one decision `{ kind: "cut", amount: 500000, from: "goal:s1", to: "spending" }` with sentence "Paused your Savings goal this month, so its ₹5,000 stays in spending money. It starts again on 7 Dec.", goalStatus text "paused this month", onTrack true: PASS. READ
  - Date: task rule 4 says next payday = `cycle.end`; the example sentence says "6 Dec". Arjun's cycle from 10 Nov ends 7 Dec (6 Dec 2026 is a Sunday; next.test.ts:22 "this cycle is 6 Nov - 7 Dec"). Built with `cycle.end`, so the test expects "7 Dec". READ
- b. Pause for "2026-10-06": `toEqual` the no-pause plan, goalTooBig lists Savings (as test k): PASS. READ
- c. Laptop pause: "Pause for Laptop was skipped because only a monthly saving goal can be paused."; unknown id and a non-object: "Pause 1 was skipped because that goal wasn't found."; bad date: "Pause for Savings was skipped because its month isn't a valid date."; buckets and decisions unchanged; same pause twice equals once: PASS. READ
- d. Savings paused with Laptop: Laptop bucket equals the Laptop-only plan; at ₹45,000 goalTooBig equals Laptop-only and lists only Laptop; at ₹70,000 with the ₹17,200 expense the plan is tight and goalSuggestion cuts only Laptop: PASS. READ
- next.test.ts: next plan Savings target and planned ₹5,000, "on track", no "Paused" sentence: PASS. READ
- All through `fixtures.plan()` / next.test `next()`, so `checkInvariant` runs: PASS. READ
- No other test changes: PASS (diff only appends). READ
- CLAUDE.md count 134: PASS. 129 + 5 new; `grep -c "^\s*it("` gives 132 because it misses 2 plan.test.ts tests vitest runs (64 run vs 62 lines). READ (counts), INFERRED (that 129 was right before).
- Verify commands: PASS (above). READ

## Found, not fixed
- docs/PLAN.md "Pause input decided" example says "It starts again on 6 Dec."; for Arjun the engine says 7 Dec (payday moves off Sunday). PLAN wording not changed. READ
- Task context says "next payday 6 Dec" for the Goal too big setup; the cycle ends 7 Dec. READ
- A paused goal plus a goalCuts Yes in the same cycle gives today's warning "only ₹0 was set aside for it, so ₹0 was moved." (rule 6 accepts it). Not tested. INFERRED
- The pause decision says "its ₹5,000 stays in spending money" even when only ₹3,000 was left for the goal (task 036 test a). Spending gets ₹3,000 more, not ₹5,000. This is the decided wording, but the number can read as more than moved. READ

## Could not verify
- Full suite not run (not asked). Other test files (balance, dates, format, rules) not run. INFERRED: they do not touch goals.
- Phone (Hermes): not checked; no new Intl calls added. READ
