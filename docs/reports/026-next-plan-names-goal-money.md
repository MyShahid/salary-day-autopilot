# Report 026: Engine: next plan names goal money held for late-salary bills

## Summary
Plan now carries `lateHold` (spending part and goal parts of the late-salary hold). next.ts pays early bills from spending money, then goal money, then Emergency money, and names each source.
Arjun's late case now says "Laptop goal money". No amount, warning or carryIn changed. 7 files, 90 tests pass, typecheck clean.

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ
- Uncommitted before start: docs/PROJECT_STATE.md (026 planned by /next, 2 lines) and untracked docs/tasks/026 file, both from this task's planning. apps/mobile/src/uniwind-types.d.ts shows as modified but `git diff` prints no content lines (line endings only). Not from this task, left alone. READ
- `git fetch origin` ran clean. origin/main head 359d54c. READ
- Last commits on the task files: 1f28372 (025), c245820 (024), 1111aef (022). READ
- Status was "approved". READ

## Files changed
- packages/engine/src/types.ts: optional `Plan.lateHold` field (line 180). READ
- packages/engine/src/plan.ts: `joinWords` exported (line 67); `lateHold` set when the hold bucket is created (lines 512, 529-532); added to the returned Plan only when set (line 762). READ
- packages/engine/src/next.ts: three pools (spending, goal, Emergency money) and sources joined with `joinWords` (lines 3, 18-47). READ
- packages/engine/src/__tests__/next.test.ts: sentence 1 of the Arjun late test (line 85). READ
- packages/engine/src/__tests__/late.test.ts: next-plan sentences check in the ₹36,000 test (lines 105-108); new `lateHold` test (lines 111-118). READ
- docs/reports/026-next-plan-names-goal-money.md: this report.
- docs/tasks/026-next-plan-names-goal-money.md: Status line only.

Join helper: exported `joinWords` from plan.ts (not a local copy). index.ts uses named exports for plan.ts, so the package API does not change. READ

## Commands run
Before the code change (tests already edited):
- `npx vitest run packages/engine/src/__tests__/late.test.ts`: 2 failed, 6 passed (8). READ
  - "spending money covers part and the goal the rest": received "...from this month's spending money and Emergency money...", expected "...spending money, Laptop goal money and Emergency money...".
  - "lateHold records ...": expected undefined to deeply equal `{ fromSpending: 0, ... }`.
- `npx vitest run packages/engine/src/__tests__/next.test.ts`: 1 failed, 9 passed (10). READ
  - "fully paid from the goal money held this month, then Emergency money": received "...spending money and Emergency money...", expected "...Laptop goal money and Emergency money...".

After the code change, one by one:
- late: 8 passed (8). READ
- next: 10 passed (10). READ
- plan: 27 passed (27). READ
- balance: 10 passed (10). READ
- rules: 7 passed (7). READ
- dates: 11 passed (11). READ
- format: 17 passed (17). READ
- `npm run typecheck`: `tsc --noEmit`, no errors. READ

## Changed old values
| file:line | old | new | reason |
|---|---|---|---|
| next.test.ts:85 | "Pay Money sent home (₹5,000, due 10 Nov) from this month's spending money and Emergency money, because your salary comes on 12 Nov." | "Pay Money sent home (₹5,000, due 10 Nov) from this month's Laptop goal money and Emergency money, because your salary comes on 12 Nov." | the ₹4,000 held came from the Laptop goal, spending money was ₹0 |

No other old value changed. No amount, warning or carryIn assertion was edited. READ

## Final sentences (from the engine, via passing tests)
- Arjun late, 31 Oct (next.test.ts:84-87): READ
  - "Pay Money sent home (₹5,000, due 10 Nov) from this month's Laptop goal money and Emergency money, because your salary comes on 12 Nov."
  - "Pay Phone and internet (₹1,000, due 10 Nov) from this month's Emergency money, because your salary comes on 12 Nov." (unchanged)
- Balance ₹36,000 (late.test.ts:105-108): READ
  - "Pay Money sent home (₹5,000, due 10 Nov) from this month's spending money, Laptop goal money and Emergency money, because your salary comes on 12 Nov."
  - "Pay Phone and internet (₹1,000, due 10 Nov) from this month's Emergency money, because your salary comes on 12 Nov."
- Balance ₹40,000 (next.test.ts:99-102): both still "from this month's spending money". READ
- `lateHold` in Arjun late case: `{ fromSpending: 0, fromGoals: [{ goalId: "g1", name: "Laptop", amount: 400000 }] }`. Absent on time and with `lateSalaryKeepGoals: true`. READ (late.test.ts:111-118)

## Done means
- New and changed tests failed before, pass after: PASS (see Commands run). READ
- Arjun's late next plan says "Laptop goal money", not "spending money": PASS (next.test.ts:85). READ
- No amount, warning or carryIn changes in any test: PASS. Only next.test.ts:85 changed among old assertions; all old amount, warning and carryIn checks pass unedited. READ
- All 7 engine test files pass; typecheck clean: PASS. READ

## Found, not fixed
- Engine test count is now 90 (was 89: one new test in late.test.ts). CLAUDE.md still says 89 tests. Not edited (task Out of scope). READ
- Wording differs between screens: this month's hold sentence says "from your Laptop goal" (plan.ts:552), the next plan says "Laptop goal money". Both true; Shahid may want one wording. READ
- Two-goal wording ("Laptop and Bike goal money") has no test; sample data has one goal. READ
- next.ts trusts `lateHold` amounts and no longer reads `hold.left` when `lateHold` is set. Same total today only because the hold bucket is never drawn by expenses (plan.ts draw order). If the hold ever joins the draw order, next.ts would overpay. INFERRED
- apps/mobile/src/uniwind-types.d.ts shows as modified with no content diff (line endings). Not from this task. READ

## Follow-up, 2 Dec (Shahid: "not fixed wala fix krte", outside the task flow)
- Test count: CLAUDE.md now says 91 tests (late 9 + next 10 + plan 27 + balance 10 + rules 7 + dates 11 + format 17). READ
- Two-goal test added (late.test.ts, "two goals give money ..."): Bike goal g2 (₹18,000, deadline 1 Jan 2027) added to Arjun late case. `lateHold` = Laptop ₹1,040 then Bike ₹2,960 (latest deadline gives first), split total equals the hold's `left` ₹4,000. Hand check: Bike needs ₹6,000 a month, so Laptop gets ₹7,040 - ₹6,000 = ₹1,040. READ (test passes)
- Two-goal sentence: "Pay Money sent home (₹5,000, due 10 Nov) from this month's Laptop and Bike goal money and Emergency money, because your salary comes on 12 Nov." Two "and"s. Shahid picked "Leave as is" (2 Dec, PLAN.md); test records it. READ
- Wording mismatch ("from your Laptop goal" vs "Laptop goal money"): kept, same decision. READ
- `hold.left` risk: the new test asserts split total === hold `left`, so a future draw on the hold fails a test. No engine code changed. READ
- uniwind-types.d.ts: left alone (not engine, line endings only). READ
- Not from this report: Claude subscription ₹2,399 on the 2nd added to apps/mobile/src/data/fakeHome.ts Paid list (Shahid, 2 Dec). Home numbers unchanged because paid bills are already out of the balance. `npx tsc --noEmit` in apps/mobile clean. READ
- After: late 9 passed, next 10 passed, `npm run typecheck` clean. READ

## Could not verify
- Full suite (`npm test`) not run, per rules. The 7 files were run one by one instead.
- How the sentence reads on a phone (no app screen uses the engine yet). READ (CLAUDE.md: nothing imports the engine yet)
