# 025 report: late-salary hold also takes this cycle's goal money

## Summary
When the salary is late, the hold for early bills now takes spending money, then goal money for whatever spending money and Emergency money cannot cover. New `lateSalaryKeepGoals` input skips the goal part.
Arjun's late case: ₹4,000 held from Laptop, Emergency money pays ₹2,000, no "short" warning. 7 engine files pass (89 tests), typecheck clean. READ

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ
- Uncommitted before this task: docs/PLAN.md and docs/PROJECT_STATE.md (from /next 025), untracked task file (from /next). READ
- `apps/mobile/src/uniwind-types.d.ts` shows as modified but `git diff --stat` lists no content change, only a LF/CRLF warning. Same as reports 020 and 021. Not touched. READ
- `git fetch origin` ran. origin/main top is 359d54c. READ
- Last engine commit: c245820 (task 024). READ

## Files changed
- `packages/engine/src/types.ts`: new optional `EngineProfile.lateSalaryKeepGoals?: boolean` with a doc comment. READ
- `packages/engine/src/validate.ts`: `CleanInput.profile.lateSalaryKeepGoals: boolean`, set to `p.lateSalaryKeepGoals === true` (anything else is false, no warning). READ
- `packages/engine/src/plan.ts`: hold block takes goal money after spending money, goal and hold sentences. READ
- `packages/engine/src/__tests__/late.test.ts`: first test rewritten, 3 new tests. READ
- `packages/engine/src/__tests__/next.test.ts`: "partly paid" test is now "fully paid from the goal money held". READ
- `docs/reports/025-late-salary-hold-goal-money.md`: this report.
- `docs/tasks/025-late-salary-hold-goal-money.md`: Status line only.

## How the hold works now (plan.ts hold block)
- `fromSpending = min(spending.planned, hold.amount)`, same as before. READ
- `need = hold.amount - fromSpending - buffer.planned`, or 0 when `lateSalaryKeepGoals` is true. READ
- Goals give `min(goal.planned, need)` each, latest deadline first (`goalBuckets` reversed). Goal planned goes down by that amount. READ
- Hold bucket planned = fromSpending + goal money. It is created when that is > 0, so also when only goals give. Planned never goes above `hold.amount`, because need is at most hold.amount - fromSpending. READ
- Emergency money is not moved. next.ts is unchanged: it pays from `hold.left + spending.left`, then `buffer.left`. READ

## Commands run
Before the code change (tests already written):
- `npx vitest run packages/engine/src/__tests__/late.test.ts`: 3 failed, 4 passed. READ
  - "no spending money left...": first run `expected 704000 to be 604000` (my own hand maths was wrong, Laptop on time is ₹7,040). After fixing the test value: `No bucket named Kept for bills before late salary`.
  - "goal money smaller than the gap...": `No bucket named Kept for bills before late salary` (the "without" values 144000 and 0 passed first).
  - "spending money covers part...": `expected { id: 'hold', ... } to match object { target: 600000, planned: 400000 }`.
  - "Keep goal money..." PASSED before the change. It asserts today's behaviour, which is what the flag must keep. READ
- `npx vitest run packages/engine/src/__tests__/next.test.ts`: 1 failed, 9 passed. Received the old sentences: "Pay ₹2,000 of Money sent home ... from this month's Emergency money ..." and "... You'll be ₹4,000 short for 2 days." READ

After the code change:
- late.test.ts: 7 passed. READ
- next.test.ts: 10 passed. READ
- plan.test.ts: 27 passed. READ
- balance.test.ts: 10 passed. READ
- rules.test.ts: 7 passed. READ
- dates.test.ts: 11 passed. READ
- format.test.ts: 17 passed. READ
- Total 89 (86 before + 3 new). READ
- `npm run typecheck`: no output, exit 0. READ

## Changed old values
- late.test.ts:17-29 (old test "no spending money left (the Laptop goal took it), so nothing is held"): old: no hold bucket, no hold sentences. New: hold bucket target 600000 planned 400000, Laptop 704000 -> 304000, Emergency money 200000, spending 0, safe to spend 0, next plan no "short for" warning, carryIn 0. Reason: the goal now gives ₹4,000. READ
- next.test.ts:80-94 "partly paid": READ
  - Name: "partly paid from this month's spare money, with the exact gap warned" -> "fully paid from the goal money held this month, then Emergency money".
  - this_cycle sentences: old "Pay ₹2,000 of Money sent home (₹5,000, due 10 Nov) from this month's Emergency money, because your salary comes on 12 Nov." and "₹6,000 due on 10 Nov but salary comes 12 Nov. You'll be ₹4,000 short for 2 days." New "Pay Money sent home (₹5,000, due 10 Nov) from this month's spending money and Emergency money, because your salary comes on 12 Nov." and "Pay Phone and internet (₹1,000, due 10 Nov) from this month's Emergency money, because your salary comes on 12 Nov."
  - warnings[0] = the short warning -> no warning contains "short for".
  - Money sent home: target 300000, planned 300000 -> target 0, planned 0.
  - Phone and internet: target 100000, planned 100000 -> target 0, planned 0.
  - carryIn 0 and daysLeft 25 unchanged.
- late.test.ts:31-50 (full from spending) and next.test.ts:96-110 (fully paid, fully short): unchanged and passing. No other old value changed. READ

## Engine numbers (all from the engine, paise)
- Arjun, 31 Oct, salary late to 12 Nov, no balance date: Laptop on time 704000, late 304000; hold 400000 of target 600000; Emergency money 200000 pays the rest. READ
- Partial: balance 2700000 on 31 Oct. Without late: Laptop 144000, spending 0. Late: hold 144000 of 600000, Laptop 0. Next plan: "₹6,000 due on 10 Nov but salary comes 12 Nov. You'll be ₹2,560 short for 2 days." (6,000 - 1,440 - 2,000). READ
- Spending + goal: balance 3600000 on 31 Oct. Without late: spending 244000, Laptop 800000. Late: hold 400000 (2,440 spending + 1,560 Laptop), spending 0, Laptop 644000. Next plan has no "short for" warning. READ
- Keep goal money (`lateSalaryKeepGoals: true`): no hold bucket, Laptop same as on time, next plan "... You'll be ₹4,000 short for 2 days." READ

## Final sentences
- Hold, spending only: unchanged ("Kept ₹X of this month's spending money for ..." / "... towards the ₹T for ..."). READ
- Hold with goal money, covered (hold + Emergency money >= target): "Kept ₹X for <names> (due <dates>), because your salary comes on <date>: ₹S of this month's spending money and ₹G from your <goal> goal. Your Emergency money pays the other ₹B." The spending part is dropped when S is 0. Several goals: "from your A and B goals". The Emergency money sentence is dropped when B is 0. READ
- Hold with goal money, still short: "Kept ₹X towards the ₹T for <names> (due <dates>), because your salary comes on <date>: ... Your Emergency money pays ₹B more." READ
- B = min(Emergency money planned, target - X). Emergency money is still not moved; the sentence only says what next.ts will pay from it. READ
- Example (Arjun): "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹4,000 from your Laptop goal. Your Emergency money pays the other ₹2,000." READ
- Example (partial): "Kept ₹1,440 towards the ₹6,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹1,440 from your Laptop goal. Your Emergency money pays ₹2,000 more." READ
- Example (spending + goal): "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹2,440 of this month's spending money and ₹1,560 from your Laptop goal. Your Emergency money pays the other ₹2,000." READ
- Goal that gave money: "Put ₹P towards your <goal> goal. ₹G less than planned, kept for bills before your late salary on <date>." Example: "Put ₹3,040 towards your Laptop goal. ₹4,000 less than planned, kept for bills before your late salary on 12 Nov." READ
- Tuned: when the goal is left with ₹0, a "reserve" decision can't have amount 0 (invariant), so the same sentence goes out as a "cut" decision, amount = G, from the goal id, to "hold": "Put ₹0 towards your Laptop goal. ₹1,440 less than planned, kept for bills before your late salary on 12 Nov." READ

## Wording round (Shahid, 30 Nov: "improve it then")
- First version said "Kept ₹4,000 towards the ₹6,000 ..." for Arjun, which read as partial. Decision written to docs/PLAN.md (after the "Task 025 approved" line). READ
- Tests changed first: the 3 hold sentences in late.test.ts. Run: 3 failed, 4 passed. READ
- Code: plan.ts goal-money hold sentence uses hold + Emergency money for "covered", and adds the Emergency money sentence. READ
- After: late 7, next 10, plan 27, balance 10, rules 7, dates 11, format 17 passed; typecheck exit 0. READ

## Done means
- New and changed tests failed before the code change and pass after: PASS, except "Keep goal money", which passed before too because it checks today's behaviour (see Commands run). READ
- Arjun's late case: ₹4,000 from Laptop, no short warning in the next plan: PASS (late.test.ts first test, next.test.ts "fully paid..."). READ
- `lateSalaryKeepGoals: true` keeps goal money and shows the ₹4,000 short warning: PASS. READ
- A partial-hold test exists: PASS ("goal money smaller than the gap..."). READ
- All 7 engine test files pass, typecheck clean: PASS (89 tests, tsc exit 0). READ

## Found, not fixed
- Spending-only hold sentence still says "towards the ₹T" when spending covers part and Emergency money the rest (no test covers that case). Left as the task said "unchanged". INFERRED
- next.ts calls held goal money "spending money" ("Pay Money sent home ... from this month's spending money and Emergency money"), because it pools `hold.left + spending.left`. next.ts was out of scope. READ
- A logged expense can still use Emergency money this cycle (draw order spending, buffer, goals), which then leaves less for the early bills and brings back a "short" gap. Not changed. INFERRED
- Point (4) (goal moved above bills is not taken) needs the goal-priority engine task; that task must skip such goals in this hold block. READ (task file)
- `prepareNextCycle` drops `lateSalaryKeepGoals` from the next cycle's input profile, same as `nextSalaryDate`. Fine for one late salary; the API must clear it with the late date. INFERRED

## Could not verify
- `npm run typecheck` was not run before the code change, so I can't say the new test failed typecheck then (`lateSalaryKeepGoals` was not on `EngineProfile` yet). INFERRED it would have.
- Full suite (`npm test`) not run, per CLAUDE.md. The 7 files were run one by one.
