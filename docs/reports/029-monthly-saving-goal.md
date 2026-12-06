# Report 029: Engine: monthly saving goal ("save ₹X a month", no end date)

## Summary
A goal can now be `monthlyAmount` only (no target, no deadline); the engine asks for that amount every cycle, whatever is saved. READ
Dated goals come first, monthly goals after (cut first when short); sentence "(₹5,000 a month)"; goalStatus has `kind`. READ
7 new tests failed first, then pass; 98 engine tests pass (was 91); root and mobile typecheck clean. READ

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ
- Uncommitted before start: docs/PLAN.md, docs/PROJECT_STATE.md (task 029 planning and 3 Dec decisions) and untracked docs/tasks/029-monthly-saving-goal.md. All from planning this task, so not foreign. READ
- `git fetch origin` ran; origin/main top is 359d54c "Merge branch 'task/001-fill-claude-md'". READ
- Last commits on task files: d60f8f0 (026), 1f28372 (025), c245820 (024). READ
- Task Status was "approved". READ

## Files changed
- packages/engine/src/types.ts: `EngineGoal` gets `monthlyAmount?: number | null`; `targetAmount?` and `deadline?: ... | null` optional; `GoalStatus.kind`. READ
- packages/engine/src/validate.ts: `CleanGoal.monthlyAmount: number | null`, `deadline: ISODate | null`; monthly path (money() check, > 0, else skipped with warning; targetAmount 0, deadline null); target path unchanged plus `monthlyAmount: null`. READ
- packages/engine/src/plan.ts: goal buckets = dated goals (sorted by deadline, same maths as before) then monthly goals (target = monthlyAmount, `goal = { kind: "monthly", remaining: X, monthsLeft: 1, neededPerMonth: X }`); monthly sentence; goalStatus `kind`. READ
- packages/engine/src/__tests__/plan.test.ts: new describe "Monthly saving goal" (tests a to e + sentence). No old test edited (diff: 75 added, 0 removed). READ
- packages/engine/src/__tests__/next.test.ts: one new test (next plan still targets ₹5,000). 10 added, 0 removed. READ
- packages/engine/src/__tests__/fixtures.ts: `paise(g.targetAmount ?? 0)`. Needed because `targetAmount` is now optional and typecheck failed (see Commands). Not listed in the task's files. Sample Laptop goal always has a target, so no value changes. READ
- CLAUDE.md: "91 tests, 7 files" to "98 tests, 7 files". READ
- docs/reports/029-monthly-saving-goal.md: this report.

## Commands run
- Before the change: `npx vitest run packages/engine/src/__tests__/plan.test.ts` -> `Tests 6 failed | 27 passed (33)`. READ
  - a: `AssertionError: expected [ …(2) ] to deeply equal []` (goal skipped with 2 warnings)
  - b: `Error: No bucket named Savings`
  - c: `AssertionError: expected [] to deeply equal [ { goalId: 's1', …(8) } ]`
  - d: `AssertionError: expected [ 'Laptop' ] to deeply equal [ 'Laptop', 'Savings' ]`
  - e: `AssertionError: expected [ …(2) ] to include 'The monthly amount for "Savings" can\…'`
  - sentence: `AssertionError: expected undefined to be 'Put ₹5,000 towards your Savings goal …'`
- Before the change: `npx vitest run packages/engine/src/__tests__/next.test.ts` -> `Tests 1 failed | 10 passed (11)`, `Error: No bucket named Savings`. READ
- Note: the first draft of test e only checked `"Savings" was skipped.` and passed before the change (a goal without target was already skipped). I made it check the new monthly-amount warnings, then it failed as shown. READ
- After the change, one by one: plan 33 passed, next 11, balance 10, dates 11, format 17, late 9, rules 7. Total 98. READ
- `npm run typecheck` (first run): `fixtures.ts(20,27): error TS2345: Argument of type 'number | undefined' is not assignable to parameter of type 'number'.` After the fixture fix: no errors. READ
- plan, next, balance, late, rules rerun after the fixture fix: all pass, same counts. READ
- `cd apps/mobile && npx tsc --noEmit`: exit 0, no output. READ

## Done means
- Tests a to e and the next-plan test written first and failed, then pass: PASS (output above). READ
- Target goals unchanged, old tests pass with no edits: PASS. plan.test.ts and next.test.ts diffs are additions only; all 7 files green. READ
- Monthly goal plans ₹X every cycle, no target or deadline, ignores savedAmount: PASS (tests a, b, next-plan test). READ
- goalStatus has `kind`: PASS (test c, "target" for Laptop too). READ
- Nothing under apps/ changes: PASS (`git status --short apps` empty). READ
- New test count: 98 (91 + 7). READ
- Did the tight rule's normal day change for any old test? No. Old tests have only target goals; their buckets are built by the same sort and maths, so `goalMoney` is the same. READ (code), and all old tests pass unchanged. READ
- Verify commands: all run as listed. PASS. READ

## Found, not fixed
- Late-salary hold takes goal money "latest deadline first" by reversing `goalBuckets` (plan.ts hold loop). Monthly goals are last, so they give first. Matches decision (1), but no test covers a monthly goal in the late hold. INFERRED
- A monthly goal with `savedAmount` missing still warns "The saved amount for ... is not a valid amount." (same as target goals). savedAmount means little for a monthly goal. READ (code)
- `prepareNextCycle` still adds this cycle's goal `left` into `savedAmount` for monthly goals; harmless (ignored) but the number grows. READ (code)
- Monthly goal with `monthlyAmount` given as a string (e.g. "5000") is skipped with "is not a valid amount", not treated as a target goal. Fine for zod later. INFERRED
- Same goal id used twice would make two buckets with the same id (old behaviour for target goals too). INFERRED

## Could not verify
- Phone: not run. Nothing under apps/ changed; shahidData.ts still uses the target-goal workaround (out of scope). READ
- Full suite (`npm test`) not run, per rules; files run one by one instead.
