# Report 031: Engine: apply the user's Yes to the tight-month suggestion (part 2)

## Summary
New profile input `goalCuts` moves money from a goal to spending money, only in the cycle whose start matches. READ
Goal sentence says "as you chose" (dated goals add "It is spread over the months left."), the 030 suggestion offers only what is still missing. READ
8 new tests (7 plan, 1 next), failing first; all 7 engine files pass (113 tests), typecheck clean. READ

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ
- Uncommitted before start: docs/PLAN.md (one line, the 7 Dec goalCuts decision), docs/PROJECT_STATE.md (Next step names task 031), untracked task file 031. All from planning this task, so went ahead. READ
- `git fetch origin` ran; origin/main head 359d54c. Last engine commit 5456d6d (task 030). READ

## Files changed
- packages/engine/src/types.ts: `EngineProfile.goalCuts?` with doc comment. READ
- packages/engine/src/validate.ts: clean `goalCuts` into the profile, after goals; skip with a warning on unknown goal, bad amount (not a whole number above 0) or bad date; same goal and cycle summed. READ
- packages/engine/src/plan.ts: new step after the late-salary hold moves `min(amount, planned)` from the goal to spending money for this cycle's entries, warns when capped; goal sentence and the ₹0 "cut" decision now cover the Yes. READ
- packages/engine/src/__tests__/plan.test.ts: new describe "Applying the goal suggestion", tests a to g. READ
- packages/engine/src/__tests__/next.test.ts: one test, next month's Laptop needs ₹10,800 instead of ₹10,300. READ
- CLAUDE.md: test count 105 to 113. READ

## Commands run
- Before the change: `npx vitest run packages/engine/src/__tests__/plan.test.ts`
  ```
  × a. Yes to ₹179 less into Savings ...      AssertionError: expected {...} to match object { planned: 482100, left: 482100 }
  × b. Yes to the full ₹7,839 ...             AssertionError: expected {...} to match object { planned: +0, left: +0 }
  × c. partial Yes (Savings ₹5,000 only) ...  AssertionError: expected { id: 'spending', ... } to match object { planned: 2220000, left: 500000 }
  × e. a cut above what the goal has ...      AssertionError: expected {...} to match object { planned: +0 }
  × f. unknown goal, ₹0, part-paisa ...       AssertionError: expected +0 to be 1
  × g. two entries for the same goal ...      AssertionError: expected 500000 to be 482100
  Tests  6 failed | 40 passed (46)
  ```
  Test d (past cycle changes nothing) passed before the change: it is a guard that the new code keeps true, not a new behaviour. READ
- Before the change: `npx vitest run packages/engine/src/__tests__/next.test.ts`
  ```
  × after a Yes to ₹2,000 less into Laptop this month, next month's Laptop needs more
  AssertionError: expected 680000 to be 480000
  Tests  1 failed | 11 passed (12)
  ```
- After: plan 46 passed, next 12 passed, balance 10, dates 11, format 17, late 10, rules 7 (each file run alone). READ
- After: `npm run typecheck` printed no errors. READ

## Done means
- New tests fail before, pass after: PASS (outputs above; d is a guard, see above). READ
- No existing test edited: PASS. `git diff -U0` on `__tests__` shows no removed lines; only additions. READ
- With no `goalCuts` every plan is the same as before: PASS. All 105 old tests pass unchanged; with no entries the new loop does nothing and `chosen` is 0, so the goal sentence and late-hold "cut" decision are built as before (to "hold", amount `given`). READ
- Verify commands: PASS (each engine test file alone, typecheck). READ

## Numbers worked out (READ, from the passing tests)
- a: Savings ₹4,821, spending ₹479, ₹17.74 a day = line, so Okay; no suggestion.
- b: Savings ₹0 (cut decision to "spending", ₹5,000), Laptop ₹6,761, spending ₹25,039 with ₹7,839 left, ₹290.33 a day vs ₹290.32 line: Okay.
- c: Savings ₹5,000 only: ₹5,000 left, ₹185.18 a day, Tight; suggestion ₹2,839 from Laptop only.
- e: ₹6,000 asked, ₹5,000 moved, warning text as the task file says.
- next: saved ₹12,000 + ₹4,800 = ₹16,800, ₹43,200 over 4 paydays = ₹10,800 a month (₹10,300 without the Yes); planned stays ₹8,800 (all the next cycle can give).

## Found, not fixed
- Audit 030 finding 1: the next-salary plan can still carry a `goalSuggestion`. Left as the task says. READ (no code touched there)
- When a goal ends at ₹0 because both the late-salary hold and a Yes took money, one "cut" decision is made with the two amounts added and `to: "spending"`, though part went to the hold. No test covers this mix. INFERRED (from the code; rare case)
- Warning text for an unknown goal says "Choice N" (its place in the list), which a user may not understand. Fine while the app builds the list itself. INFERRED
- An invalid entry from a past cycle (e.g. bad amount) still warns, though a valid past one is silent. Validation runs before the cycle is known. READ
- A Yes is applied before expenses are drawn, so an expense can use the moved money. That is the point of the Yes (spending money). INFERRED

## Could not verify
- How the app will build `cycleStart` (it must equal the engine's `cycle.start`, e.g. "2026-11-06" when the 7th is a Saturday). The app should take it from `plan.cycle.start`. INFERRED, saved data task.
