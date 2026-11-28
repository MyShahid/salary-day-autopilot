# 014: Engine: How often Yearly always plans a bill as yearly
Type: small change
Goal: In the engine, a bill with frequency "yearly" is always planned as kind "yearly" (split over the paydays before it is due), even when a different kind is saved, proven by a test that fails first.

Context facts:
- Shahid's rule (28 Nov): "Fix it in both places. Engine: frequency yearly always means kind yearly (failing test first, `plan.ts:52-53`), so old data and the web app are safe too. API: save kind = yearly when How often is Yearly, with its own test." This task is the engine half only. The API half waits for the Bills dev task. READ (docs/PLAN.md section 6, 28 Nov bullets)
- Why: the Type picker has no Yearly; Yearly lives only in How often. A bill saved as Type Bill + How often Yearly must be planned as yearly. READ (docs/PLAN.md section 6)
- Today's code, `src/lib/engine/plan.ts:51-58`:
  ```ts
  function inferKind(bill: CleanBill): BillKind {
    if (bill.kind && !(bill.kind === "yearly" && bill.dueMonth === null)) return bill.kind;
    if (bill.frequency === "yearly") return "yearly";
    if (/credit\s*card/i.test(bill.name)) return "card";
    if (/\brent\b/i.test(bill.name)) return "rent";
    if (/\bemi\b|\bloan\b/i.test(bill.name)) return "emi";
    return bill.isVariable ? "living" : "bill";
  }
  ```
  A saved kind (line 52) wins before frequency (line 53), so kind "bill" + frequency "yearly" is planned as a monthly-style "bill", not split. READ
- The fix: check `bill.frequency === "yearly"` before the saved-kind line (swap lines 52 and 53). Nothing else in `inferKind` changes. Keep line 52's condition as it is (a saved kind "yearly" on a monthly bill still falls through to the name guess). READ (code), INFERRED (fix shape)
- Safe because `validate.ts:170-181` skips any yearly bill without a valid dueMonth 1-12, so every cleaned yearly bill has a dueMonth. READ
- `inferKind` is used at `plan.ts:335` (card bills) and `plan.ts:341` (each bill's bucket kind). The yearly branch is `plan.ts:355-375`: it sets `b.yearly = { nextDue, monthsLeft, remaining, dueThisCycle }` and `b.target = Math.ceil(remaining / monthsLeft)`. READ
- `EngineBill.kind?: BillKind` "Overrides the kind guessed from name, frequency and isVariable" (`types.ts:33-34`). Update that comment to say frequency yearly always wins. READ
- No app code sets `kind` today (grep in src outside src/lib/engine finds no bill kind). Prisma Bill has no kind column (survey section 4). So web app behaviour does not change. READ
- Test fixture: `arjun()` in `src/lib/engine/__tests__/fixtures.ts:7` builds bills from `src/lib/sample-data.ts`. Bills get ids `b1`..`b7`; "Bike insurance" is 4,800, dueDay 15, dueMonth 2, yearly, priority 7. In Arjun's normal month at `NOV_10` ("2026-11-10") it is planned 1,200 (`plan.test.ts:26`). READ
- Fixture helpers: `plan(input, today)` runs the engine plus `checkInvariant`; `bucket(p, name)` finds a bucket. Imported in `plan.test.ts:5`. READ
- Test shape (in `src/lib/engine/__tests__/plan.test.ts`, new `describe` or `it` near the yearly insurance tests): take `arjun()`, set the "Bike insurance" bill's `kind` to `"bill"`, run `plan(input, NOV_10)`, expect `bucket(p, "Bike insurance")` to have `kind: "yearly"`, `planned: 1200`, and a defined `yearly` field. Add a second case with `kind: "rent"` that expects the same. Run it BEFORE the code change and record that it fails, then after and record that it passes. INFERRED (test shape)

Files likely touched:
- src/lib/engine/plan.ts (inferKind only)
- src/lib/engine/types.ts (kind comment only)
- src/lib/engine/__tests__/plan.test.ts (new test)
- docs/reports/014-engine-yearly-frequency-wins.md

Done means:
- New test exists and failed before the fix (report shows the failing output).
- inferKind checks frequency yearly first; no other engine line changed except the types.ts comment.
- New test passes, and the existing plan tests still pass.
- Verify with: `npx vitest run src/lib/engine/__tests__/plan.test.ts`, `npx vitest run src/lib/engine/__tests__/balance.test.ts`, `npx vitest run src/lib/engine/__tests__/next.test.ts`, `npm run typecheck`.
- `git status` shows only the files above plus this task file and docs/PROJECT_STATE.md.

Out of scope:
- API save rule (kind = yearly when How often is Yearly): Bills dev task.
- New frequencies (28 / 56 / 84 days), paise, yearly or one-off incomes, the Type picker, apps/mobile.
- Any other inferKind change (name guesses, the kind "yearly" + monthly case).
- Running the full suite (`npm test`): ask Shahid first.

Safety notes: Engine change, test first (CLAUDE.md rule). No DB, migration, seed or secret. No new dependency.
Status: accepted
