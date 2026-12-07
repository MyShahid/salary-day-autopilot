# 038 report: "goal too big" uses the plan's real numbers

## Summary
`leftForGoals` now starts from `baseline` minus the targets of the need buckets (carry, bills) and Emergency money, so the "goal too big" left matches the goal buckets (₹2,200, not ₹3,000). normalDay is unchanged. 4 new tests, 6 updated, all 5 engine files and typecheck pass.

## Step 0 result
- `git status`: only docs/PLAN.md, docs/PROJECT_STATE.md and the untracked tasks 037 and 038 had changes. Shahid said these are task 038's planning docs. READ
- `git fetch origin` ran. origin/main is at 359d54c. READ
- The last commit to plan.ts, plan.test.ts and CLAUDE.md is 5fdabe6 (task 036). READ
- Branch task/001-fill-claude-md, not main. Status approved. READ

## Files changed
- packages/engine/src/plan.ts: `leftForGoals` from `baseline - aboveGoals`, plus the new comment in place of "Same numbers as the normal day...". READ
- packages/engine/src/__tests__/plan.test.ts: "Goal too big" comment, a/b/f/g/k/l expected values, new tests m, n, o, p. READ
- CLAUDE.md: test count 134 to 138. READ
- docs/tasks/038-goal-too-big-real-numbers.md: Status done-pending-audit. READ
- (Planning, from /next, part of this task per Shahid: docs/PLAN.md, docs/PROJECT_STATE.md, docs/tasks/038 file.) READ

## Commands run
- Tests first: `npx vitest run packages/engine/src/__tests__/plan.test.ts` gave `Tests 9 failed | 59 passed (68)`. Failed: a, b, g, k, l, m, n, o, p. READ
- After the code change, each file was run with `npx vitest run packages/engine/src/__tests__/<file>`. READ
  - plan.test.ts: 68 passed
  - next.test.ts: 13 passed
  - late.test.ts: 12 passed
  - balance.test.ts: 10 passed
  - rules.test.ts: 7 passed
- `npm run typecheck`: `tsc --noEmit`, no errors. READ

## Done means
- m, n, o, p written first and seen failing: PASS (4 of the 9 failures). READ
- a, b, f, g, k and l changed: PASS. a, b, g, k and l failed before the code change and pass after. READ
  - f (salary ₹47,800, "equal is not too big") passed both before and after. Before the change, left was ₹10,400, so there was no message either way. It is now the only test that pins the equal edge (left ₹9,600 = ₹9,600 needed). READ (run) / INFERRED (reason)
- Tight suggestion, Applying the suggestion and Pause a to d pass unchanged: PASS. Those describes were not edited and all 68 pass. READ
- The plan.ts:746 comment is updated and plan.ts:738-744 is unchanged: PASS. The diff touches only lines 746-752. READ
- CLAUDE.md test count is 138: PASS. This is 134 + 4 new tests. Per-file counts from the runs above, plus dates 11 and format 17 from grep, add up to 138. READ (format/dates counted by grep, not run)
- Verify commands: PASS (see Commands run). READ

## Found, not fixed
- `billsPerMonth` is now used only by normalDay. READ (grep in plan.ts)
- Task 037's context facts still say "`withGoals([savings], 4040000)` leaves ₹3,000 for Savings". It really leaves ₹2,200, and goalTooBig.left now also says ₹2,200. Task 037's test a needs Shahid's A/B choice: salary ₹41,200, or expect ₹2,200. READ (probe) / INFERRED (037 impact)
- After a short salary, a late-salary hold or a goal Yes, the goal bucket can be lower than `left`. That is intended by the "Left start decided" rule in PLAN. INFERRED

## Could not verify
- Full suite not run (not allowed). dates.test.ts and format.test.ts were not run; they don't touch plan.ts goalTooBig. INFERRED
- No test with a mid-cycle balance asserts goalTooBig. INFERRED (grep: goalTooBig only in plan.test.ts)
