# 031: Engine: apply the user's Yes to the tight-month suggestion (part 2)
Type: implementation
Goal: A new engine input lets the user's Yes put less into a goal this cycle; that money goes to spending money, the plan explains it, and next month a dated goal spreads the missing amount over its months left. Failing tests first.

Context facts:
- Decision (Shahid, 3 Dec, docs/PLAN.md section 6 "Flexible goals in a tight month, decided"): the engine only suggests; goals stay full until the user says Yes, e.g. "Tight this month. Put ₹3,000 less into iPhone? The ₹3,000 is spread over the months left." [Yes] [No]. Savings gives first, then the dated goal. READ
- Task order (Shahid, 6 Dec, PLAN section 6 "Task order, decided"): 1. task 030 suggest only (accepted 7 Dec). 2. Engine: apply the user's Yes (input that puts less into a goal this cycle) = this task. 3. "goal too big" message and Move date. 4. Saved data. 5. Paid flow. READ
- Task 030 (accepted, commit 5456d6d) added `Plan.goalSuggestion?: { amount; cuts: { goalId; name; kind: "monthly" | "target"; amount }[]; safeToSpendAfter; text }` (types.ts, Plan). Built in plan.ts:705-739 from `b.left` of goal buckets in `[...goalBuckets].reverse()` order, line = `ceil(normalDay / 2)`, need = `line * daysLeft - spending.left`, rounded up to whole rupees. READ
- Audit 030 finding 1 (docs/audits/030.md): the next-salary plan can also carry a `goalSuggestion`; "the part 2 apply-the-Yes task should decide it". This task leaves that as is (see Out of scope); note it in the report. READ
- Existing pattern for a cycle-only choice: `EngineProfile.lateSalaryKeepGoals?: boolean` (types.ts:22-26), cleaned in validate.ts:168 and returned in the clean profile (validate.ts:286; type at validate.ts:57-64). READ
- `prepareNextCycle` (plan.ts:122-175) builds the next cycle's profile fresh: `{ salaryAmount, payDay, currentBalance: 0 }`, so a new profile field does NOT carry into the next plan. Goals carry over as `savedAmount + bucket.left` (plan.ts:153). So a dated goal that got less this cycle has more `remaining` next cycle, and `neededPerMonth = ceil(remaining / max(1, monthsLeft))` (plan.ts:427-429) spreads it. READ
- Cycle: `const cycle = payCycle(todayISO, profile.payDay, settings.holidays)` at plan.ts:207; `cycle.start` is an ISODate. READ
- Goal buckets: plan.ts:421-441. `goalBuckets = [...datedGoals, ...monthlyGoals]`, bucket id `goal:${g.id}`. `b.goal = { kind, remaining, monthsLeft, neededPerMonth, deadline? }`. READ
- Allocation order (plan.ts:450-456), salary-gap cuts (plan.ts:464-515), late-salary hold takes goal money (plan.ts:517-545, `goalTakes` map), then "What was set aside" sentences (plan.ts:548-602). The goal sentence (plan.ts:575-589) appends " ₹X less than planned, kept for bills before your late salary on [date]." when the hold took money, and pushes a "cut" decision instead of "reserve" when the goal is left at ₹0 (decisions need a positive amount). READ
- `decide(list, kind, amount, from, to, sentence)` is the decision helper used throughout plan.ts. `rs()` formats paise ("₹179", paise only when not .00). `fmt()` formats dates. READ
- Status uses `spending.left` (plan.ts:663-697), so moving money into spending can turn Tight into Okay. normalDay uses goal `target`, not planned, so it does not change. READ
- `checkInvariant` runs in tests via `fixtures.plan()`; moving money between buckets keeps totals the same (INFERRED, the test run proves it).
- validate.ts warnings: bad profile fields push a plain-English warning and fall back (e.g. validate.ts:151-166). READ
- Test fixtures (plan.test.ts:459-470, "Tight month goal suggestion"): `savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }`, `laptop()` = Arjun's dated goal (₹48,000 left by 1 Apr 2027, ₹9,600 a month over 5 paydays), `withGoals(goals, salaryAmount, events)`. Test a: salary ₹43,500 on NOV_10 is Tight, safe ₹11.11 a day, suggestion ₹179 from Savings, safeToSpendAfter 1774, normalDay 3548 paise. Test b: salary ₹70,000 with a ₹17,200 expense on 9 Nov, suggestion ₹5,000 Savings + ₹2,839 Laptop. Arjun's cycle on NOV_10: 6 Nov to 7 Dec, 27 days left. READ
- next.test.ts uses `buildNextSalaryPlan(input, today)` (next.test.ts:3-9). READ
- CLAUDE.md Commands line says "105 tests, 7 files". Update the count. READ

What to build (input shape decided by Shahid, 7 Dec, option A):
1. types.ts, `EngineProfile`: add
   `goalCuts?: { goalId: string; amount: number; cycleStart: Date | ISODate }[] | null;`
   Doc comment: the user said Yes to putting less into a goal; applies only in the cycle that starts on cycleStart; money goes to spending money.
2. validate.ts: clean it into `goalCuts: { goalId: string; amount: number; cycleStart: ISODate }[]` on the clean profile. Skip an entry with a warning when amount is not a whole number above 0, cycleStart is not a valid date, or goalId is not a goal in the input. Sum two entries for the same goal.
3. plan.ts, after the late-salary hold (plan.ts:545) and before "What was set aside":
   - Use only entries whose `cycleStart === cycle.start`. Others are ignored with no warning (old Yes from a past cycle).
   - For each goal bucket with a cut: `take = min(amount, b.planned)`; `b.planned -= take`; `spending.planned += take`. If take < amount, add a warning: "You chose to put ₹X less into [goal], but only ₹Y was set aside for it, so ₹Y was moved."
   - Goal sentence: append " ₹X less than planned this month, as you chose." (monthly) or " ₹X less than planned this month, as you chose. It is spread over the months left." (target). If the goal is left at ₹0, push a "cut" decision from the goal to "spending" with that sentence, like the late-hold case.
   - No change to normalDay, the Tight rule, goal order or the 030 suggestion code. The suggestion is worked out again from the new spending money, so after a full Yes it is gone, and after a partial one it offers the rest.
4. Tests, written first and shown failing:
   plan.test.ts, new describe "Applying the goal suggestion":
   a. Test-a setup plus `goalCuts: [{ goalId: "s1", amount: 17900, cycleStart: "2026-11-06" }]`: Savings planned 482100, Spending money planned 47900, safeToSpendToday 1774, status "okay", no goalSuggestion, Savings sentence ends "₹179 less than planned this month, as you chose."
   b. Test-b setup, Yes to the full ₹7,839 (two entries): Savings 0 with a "cut" decision, Laptop ₹2,839 less with the "spread over the months left" sentence, status not "tight".
   c. Partial Yes (Savings ₹5,000 only in test-b setup): still Tight, goalSuggestion now offers only the Laptop part.
   d. cycleStart of a past cycle (e.g. "2026-10-06"): plan equals the plan with no goalCuts.
   e. Amount above what the goal has: capped, with the warning.
   f. Unknown goalId, amount 0 or not whole: skipped with a warning, buckets as with no cut.
   next.test.ts, one test: after a Yes that puts less into Laptop this cycle, the next salary plan's Laptop needs more a month (remaining spread over its months left). Work out exact numbers in /do.

Files likely touched:
- packages/engine/src/types.ts
- packages/engine/src/validate.ts
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- packages/engine/src/__tests__/next.test.ts
- CLAUDE.md (test count only)

Done means:
- New tests fail before the change (output pasted in report), pass after.
- No existing test edited; every existing test still passes.
- With no `goalCuts` every plan is the same as before.
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, each other engine test file one by one, and `npm run typecheck`.

Out of scope:
- Saving the Yes anywhere (saved data task, step 4), app screens, API.
- Whether the next-salary plan should show a `goalSuggestion` (audit 030 finding 1): leave as is, list under "Found, not fixed".
- "Goal too big" message, Move date, past-deadline wording (step 3).
- Changing the Tight rule, normalDay, goal order, late-hold logic, next.ts.

Safety notes: engine logic change, so failing tests first (CLAUDE.md). No DB, no migrations, no installs, no secrets. Do not run `npm test`; run single files.

Open: none. Input shape decided (Shahid, 7 Dec, option A): profile field `goalCuts` with the cycle start date, not a new event type (docs/PLAN.md section 6).

Status: accepted
