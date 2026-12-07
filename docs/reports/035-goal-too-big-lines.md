# 035 report: "goal too big" one line per goal (step 3c)

## Summary
`goalTooBig` now gives each goal its own `text` line (dated: "lower it or move its date", monthly: "lower it or pause it this month"), in the user's goal order. A single monthly goal says "Lower the goal or pause it this month."; several goals get one sentence plus one line per goal, no brackets. Tests a, b, g updated, k and l added; 5 failed before the code change, all pass after. READ

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ
- Uncommitted before start: docs/PLAN.md (task 035 "Per-goal line decided" line), docs/PROJECT_STATE.md (Next step names task 035), untracked task file. All from planning this task, so not stopped. READ
- `git fetch origin` ran; origin/main top is 359d54c. READ
- Last commits touching the task files: ab24fc5 (034), 12ce1a7 (033). READ

## Files changed
- packages/engine/src/plan.ts: per-goal `text` built in the "Goals bigger than what is left" block; single-goal ending by kind; several-goals text = lead sentence + goal lines.
- packages/engine/src/types.ts: `text: string` on each `Plan.goalTooBig.goals` entry, with a doc comment.
- packages/engine/src/__tests__/plan.test.ts: tests a, b, g updated (per-goal `text`, new b and g message); tests k and l added.
- CLAUDE.md: test count 127 to 129.
- docs/tasks/035-goal-too-big-lines.md: Status done-pending-audit.

## Commands run
- `npx vitest run packages/engine/src/__tests__/plan.test.ts` before plan.ts change: `Tests 5 failed | 55 passed (60)`; failed a, b, g, k, l. READ
- Same after change: `Tests 60 passed (60)`. READ
- `npx vitest run packages/engine/src/__tests__/late.test.ts`: `12 passed (12)`. READ
- `npx vitest run packages/engine/src/__tests__/next.test.ts`: `12 passed (12)`. READ
- `npm run typecheck`: exit 0, no output from tsc. READ

## Done means
- Tests a, b, g updated, k and l added, all seen failing first: PASS. 5 failed (a, b, g, k, l) before plan.ts change. READ
- Single dated goal text unchanged: PASS. a and d message strings not edited and pass (a only gained the per-goal `text` field). READ
- Single monthly goal "Lower the goal or pause it this month.": PASS, test k. READ
- Several goals: no brackets, one line per goal in user order, ending by kind: PASS, tests b, g, l. READ
- Each `goalTooBig.goals` entry has its own `text`, in user order: PASS, tests a, b, g, k, l (`toEqual`). READ
- `needed`, `left`, ids, names, kinds, perMonth, buckets unchanged for existing tests: PASS. Those values in a, b, g are unchanged in the test diff; c to j untouched and pass; late and next pass. READ
- Verify commands: PASS, see above. READ

## Found, not fixed
- Test count 129 is 127 + 2 new tests; the full suite was not run to confirm it (not allowed without asking). INFERRED
- Test b's name now says "one line per goal"; renaming a test title was a small extra edit to keep it true. READ

## Could not verify
- Full suite (129 tests) not run, per rules. Other test files outside plan, late, next not run.
- How the lines look on a phone screen (no app change in this task).
