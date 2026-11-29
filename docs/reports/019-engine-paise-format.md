# 019 report: Engine paise, part 1: a paise money formatter, tests first

## Summary
Added `formatPaise` and `floorToRupees` to src/lib/engine/format.ts, additive only. READ
Tests written first in a new format.test.ts, run failing (17/17), then passing (17/17). READ
Old formatRupees tests in dates.test.ts still pass (11/11), typecheck clean. READ

## Step 0 result
- `git status`: clean on branch task/001-fill-claude-md. READ
- `git fetch origin` ok. origin/main top is 359d54c "Merge branch 'task/001-fill-claude-md'", then e548bee "Ship tasks 001 to 018". READ
- `git log -- format.ts format.test.ts`: only b41d9a1 "Auth + money engine + 33 tests". format.test.ts did not exist. READ
- Task Status was "approved". READ

## Files changed
- src/lib/engine/__tests__/format.test.ts: new, 17 tests for formatPaise and floorToRupees. READ
- src/lib/engine/format.ts: +24 lines, two new exported functions after formatRupees, nothing removed. READ
- docs/reports/019-engine-paise-format.md: this report. READ
- docs/tasks/019-engine-paise-format.md: Status set to done-pending-audit. READ

## Commands run
1. `npx vitest run src/lib/engine/__tests__/format.test.ts` (before code):
   ```
   FAIL  ... > floorToRupees > negative gives 0
   TypeError: floorToRupees is not a function
   FAIL  ... > floorToRupees > non-integer input is rounded to the nearest paisa first
   TypeError: floorToRupees is not a function
   Test Files  1 failed (1)
        Tests  17 failed (17)
   ```
   READ
2. `npx vitest run src/lib/engine/__tests__/format.test.ts` (after code): `Test Files 1 passed (1), Tests 17 passed (17)`. READ
3. `npx vitest run src/lib/engine/__tests__/dates.test.ts`: `Test Files 1 passed (1), Tests 11 passed (11)`. READ
4. `npm run typecheck`: `tsc --noEmit`, no errors printed. READ
5. `git diff --stat`: `src/lib/engine/format.ts | 24 ++++++++, 1 file changed, 24 insertions(+)`. `git diff format.ts | grep '^-'` shows only the `--- a/` header, no removed lines. READ
6. `git status --short`: ` M src/lib/engine/format.ts`, `?? src/lib/engine/__tests__/format.test.ts` (before this report and the task Status edit). READ

## Choices made
- Non-integer input: both functions round to the nearest paisa first with `Math.round`, as the task suggested and matching validate.ts:87-90. Tests: 50036.6 and 50037.4 give "₹500.37"; floorToRupees(64099.6) gives 641, 64099.4 gives 640. READ
- floorToRupees negative input returns 0, because Safe to spend is never negative (plan.ts:608 uses Math.max(0, ...), per task file). The rule itself is INFERRED, as the task said. Tested: -15100 and -1 give 0. READ
- formatPaise reuses formatRupees for the rupee part, so grouping is the same code and no Intl is used. READ
- Extra test beyond the list: -50037 gives "-₹500.37" (negative with paise). READ

## Done means
- format.test.ts written first and run once failing: PASS. Output in command 1 (17 failed, "is not a function"). READ
- formatPaise and floorToRupees added, every example passes: PASS. All 9 formatPaise examples and 4 floorToRupees examples plus negative rule are tests in format.test.ts; 17/17 pass. READ
- formatRupees and formatDate unchanged, diff only additions: PASS. 24 insertions, 0 deletions. READ
- No other src or apps file changed: PASS. git status lists only format.ts and format.test.ts under src. READ
- Verify commands run: PASS. Commands 2, 3, 4. READ

## Found, not fixed
- formatRupees uses Math.trunc, so formatRupees(-0.5) gives "-₹0" (sign taken before trunc). formatPaise avoids this because Math.round(-0.4) is -0 and `-0 < 0` is false. INFERRED (not tested for formatRupees, out of scope)
- NaN or Infinity input to formatPaise is not handled (gives "₹NaN" style output). Task did not specify. INFERRED

## Could not verify
- Behaviour on Hermes: not run on a phone. No Intl is used, so no Intl check is needed. INFERRED
