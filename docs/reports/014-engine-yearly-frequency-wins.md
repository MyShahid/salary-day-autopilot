# 014 report: Engine: How often Yearly always plans a bill as yearly

## Summary
`inferKind` now checks `frequency === "yearly"` before the saved kind, so a yearly bill saved as kind "bill" or "rent" is split over paydays like any yearly bill. A new test failed first (planned 4,800 as "bill"/"rent") and now passes. plan, balance, next tests and typecheck pass. READ

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ (git status)
- `git fetch origin` ran; origin/main has the 8 old web app commits. READ
- `git log -- plan.ts types.ts plan.test.ts`: last commit 87e247b (web app, "57 tests"). No mobile-era commits touch them. READ
- Uncommitted before this run: docs/PLAN.md, docs/PROJECT_STATE.md (28 Nov task prep), untracked task files 014, 015, 016. Treated as task prep, not touched except as below. READ
- Status was "proposed". Shahid approved it in chat on 28 Nov ("14 approve kr and start krte"), so I set it to "approved" before starting. READ

## Files changed
- src/lib/engine/plan.ts: `inferKind` lines 52 and 53 swapped. Line 52's condition unchanged. No other line. READ (git diff, 1 line changed per side)
- src/lib/engine/types.ts: `EngineBill.kind` comment now says frequency "yearly" always wins. READ
- src/lib/engine/__tests__/plan.test.ts: new `it.each(["bill", "rent"])` in "Yearly bike insurance". READ
- docs/tasks/014-engine-yearly-frequency-wins.md: Status approved, then done-pending-audit. READ
- docs/PROJECT_STATE.md: Next step updated (014 done, pending audit). READ
- docs/reports/014-engine-yearly-frequency-wins.md: this file. READ

## Commands run
- Before fix, `npx vitest run src/lib/engine/__tests__/plan.test.ts`: `Tests 2 failed | 22 passed (24)`. Both new cases: expected `kind: "yearly", planned: 1200`, received `kind: "bill"` (and `"rent"`), `planned: 4800`. READ
- After fix, same command: `Tests 24 passed (24)`. READ
- `npx vitest run src/lib/engine/__tests__/balance.test.ts`: `Tests 10 passed (10)`. READ
- `npx vitest run src/lib/engine/__tests__/next.test.ts`: `Tests 10 passed (10)`. READ
- `npm run typecheck`: `tsc --noEmit`, exit 0, no errors. READ

## Done means
- New test exists and failed before the fix: PASS (output above). READ
- inferKind checks frequency yearly first; no other engine line changed except the types.ts comment: PASS. `git diff --stat` shows plan.ts 1+/1-, types.ts 1+/1-. READ
- New test passes and existing plan tests still pass: PASS, 24/24. READ
- Verify commands (plan, balance, next, typecheck): PASS. READ
- `git status` shows only the task files plus this task file and docs/PROJECT_STATE.md: PASS for this task. Also present and not from this task: docs/PLAN.md (28 Nov prep) and untracked task files 015 and 016. READ

## Test shape change
- The task asked for "a defined `yearly` field" on the bucket. The public `Bucket` type has no `yearly` field: `plan.ts:695-697` maps buckets to id, name, kind, target, planned, spent, left, dueDates only. READ. So the test instead checks the decision sentence "split over 4 paydays", which only the yearly branch writes (`plan.ts:541-542`). READ

## Found, not fixed
- A bill saved with kind "yearly" but frequency "monthly" still falls through to the name guess (line 53 condition). Out of scope per task. READ
- The new test runs through `fixtures.plan()`, so `checkInvariant` also passed for these cases. READ

## Could not verify
- Full suite (`npm test`) not run, per rules. The web app has no code that sets `kind` (task file, READ there, not re-checked in this run). INFERRED
