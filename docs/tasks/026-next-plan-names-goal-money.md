# 026: Engine: next plan names goal money held for late-salary bills
Type: small change
Goal: When the late-salary hold took goal money, the next plan's "Pay <bill> ..." sentence names that goal money ("Laptop goal money") and stops calling it "spending money". Amounts do not change. Failing tests first.

Context facts:
- Audit 025 finding 2 (NEW TASK, READ docs/audits/025.md): next.ts says "Pay Money sent home (₹5,000, due 10 Nov) from this month's spending money and Emergency money" (next.test.ts:85), but in Arjun's late case all ₹4,000 held came from the Laptop goal and spending money was ₹0. Users see the wrong source.
- Spendura rule: every decision is explained in plain, true words (CLAUDE.md top). AI never calculates money; the engine writes these sentences.

Code today (READ, packages/engine/src, commit 1f28372):
- next.ts:23 `let spendingLeft = (now.get("hold")?.left ?? 0) + (now.get("spending")?.left ?? 0);` pools the hold bucket and spending money. next.ts:24 `bufferLeft = buffer.left`.
- next.ts:30-47 per early bill: `fromSpending = min(spendingLeft, amount)`, then `fromBuffer`. Line 39 `sources` knows only "spending money" and "Emergency money". Line 45 sentence: `Pay ${covered < u.amount ? `${rs(covered)} of ` : ""}${u.name} (${rs(u.amount)}, due ${fmt(u.dueDate)}) from this month's ${sources}, because your salary comes on ${fmt(salaryDate)}.`
- next.ts:49-55 uncovered rest gives the "short for N days" warning. next.ts:58 `carryIn = bufferLeft - current.shortfall`.
- plan.ts:510-528 hold block: `fromSpending = min(spending.planned, hold.amount)`; `goalTakes: Map<Work, number>` (goal bucket to amount taken, latest deadline first); hold bucket id "hold", name "Kept for bills before late salary", planned = fromSpending + fromGoals. Both values are local to `planCycle`; the returned Plan does not carry the split, so next.ts cannot tell goal money from spending money today.
- The hold bucket is never in the expense draw order (plan.ts:604-609: spending, buffer, goals reversed, living reversed), so `hold.left === hold.planned`. INFERRED from the draw order (spent stays 0).
- plan.ts:67 `joinWords` is a private helper ("a, b and c"). plan.ts:721 is the `return {` of the Plan object. types.ts:145-170 `interface Plan`.
- Tests today (READ): next.test.ts:79-92 "fully paid from the goal money held this month, then Emergency money" (Arjun, 31 Oct, nextSalaryDate 12 Nov) expects sentence 1 "...from this month's spending money and Emergency money..." and sentence 2 "Pay Phone and internet (₹1,000, due 10 Nov) from this month's Emergency money, because your salary comes on 12 Nov.". next.test.ts:94-103 (balance ₹40,000) expects both from "spending money". late.test.ts:83-105 "spending money covers part and the goal the rest" (balance ₹36,000: hold ₹2,440 spending + ₹1,560 Laptop, Emergency ₹2,000) checks only the next plan's warnings, not its sentences.
- Engine tests today: 7 files, 89 tests (CLAUDE.md, audit 025).

Exact rules for /do (Claude's design, INFERRED, Shahid approves with the task):
- Plan gets a new optional field `lateHold?: { fromSpending: number; fromGoals: { goalId: string; name: string; amount: number }[] }` (types.ts `Plan`), set in plan.ts only when the hold bucket is created, from `fromSpending` and `goalTakes` (goal order as in goalTakes). Absent otherwise.
- next.ts pays each early bill in this order (total covered stays the same, so amounts, warnings and carryIn do not change):
  1. spending pool = `lateHold.fromSpending` + `spending.left` (or the whole hold.left + spending.left when `lateHold` is absent, as today), named "spending money";
  2. goal pool = sum of `lateHold.fromGoals`, named "<goal names> goal money" (one goal: "Laptop goal money"; two: "Laptop and Bike goal money");
  3. Emergency money as today.
- `sources` joins the used names with joinWords style ("a, b and c"). Copy a small local join in next.ts or export `joinWords` from plan.ts (either is fine, say which in the report).
- Expected sentences:
  - Arjun late, 31 Oct: "Pay Money sent home (₹5,000, due 10 Nov) from this month's Laptop goal money and Emergency money, because your salary comes on 12 Nov." Phone and internet sentence unchanged.
  - Balance ₹36,000 case: Money sent home from "spending money, Laptop goal money and Emergency money" if the engine pays it first. Take the exact sentences from the engine and list them in the report.
- Exact strings may be tuned if needed; list the final strings in the report.

Failing tests first:
- next.test.ts:79-92: change sentence 1 to the new wording. Everything else in that test stays.
- late.test.ts:83-105: add an exact check of the next plan's `this_cycle` sentences (three sources in one sentence).
- New test (late.test.ts or next.test.ts): `lateHold` is absent on an on-time plan and on `lateSalaryKeepGoals: true`, and equals `{ fromSpending: 0, fromGoals: [{ goalId: "g1", name: "Laptop", amount: 400000 }] }` in Arjun's late case. Check the goal id in sample-data.ts.
- next.test.ts:94-110 and all other old values must not change. If any amount, warning or carryIn changes, stop and report it.
- Run late.test.ts and next.test.ts before the code change and record the failures.

Order of work:
1. Write the failing tests, run late and next, record failures.
2. Change types.ts, plan.ts (set `lateHold`), next.ts (three pools and sources).
3. Run late, next, plan, balance, rules, dates, format one by one.
4. `npm run typecheck`.
5. Write docs/reports/026-next-plan-names-goal-money.md: every changed old value (file:line, old, new, reason), final sentences.

Files likely touched:
- packages/engine/src/next.ts, plan.ts, types.ts
- packages/engine/src/__tests__/next.test.ts, late.test.ts
- docs/reports/026-next-plan-names-goal-money.md (new)

Done means:
- New and changed tests failed before the code change (recorded) and pass after.
- Arjun's late case next plan says "Laptop goal money", not "spending money".
- No amount, warning or carryIn changes in any test.
- All 7 engine test files pass; typecheck clean.
- Verify with: `npx vitest run packages/engine/src/__tests__/late.test.ts`, then next, plan, balance, rules, dates, format one by one, then `npm run typecheck`.

Out of scope:
- Audit 025 finding 3 (logged expense can use Emergency money first): Emergency money offer task.
- Spending-only hold sentence "towards the ₹T" (report 025 Found, not fixed).
- Goal-above-bills (point 4), giving goal money back when spending money is left at cycle end, any change to how much is held or paid.
- apps/mobile, apps/api, DB, prisma. Running `npm test`. CLAUDE.md test count (update only if the count changes: then note it under Found, not fixed for the audit).

Safety notes: Engine sentence change, so failing tests first (CLAUDE.md). Whole paise Int only, no floats. No DB, no migration, no secrets. checkInvariant runs via fixtures `plan()` and in late.test.ts.
Status: accepted
