# 030: Engine: tight-month suggestion to put less into goals (part 1, suggest only)
Type: implementation
Goal: When the plan is Tight, the engine returns a suggestion: how much less to put into goals (Savings first, then dated goals) to bring safe to spend back up to half a normal day. It does not change any bucket. Failing tests first.

Context facts:
- Decision (Shahid, 3 Dec, docs/PLAN.md section 6 "Flexible goals in a tight month, decided"): (a) the engine only suggests and the user picks; goals stay full until the user says Yes, e.g. "Tight this month. Put ₹3,000 less into iPhone? The ₹3,000 is spread over the months left." [Yes] [No]. (b) Savings (monthly goal) gives first, then the dated goal only if still tight; a dated goal's missing amount spreads over its months left. (c) Daily money to protect is half a normal day (the Tight line), not a fixed amount. The 30 Nov "no spending floor" rule stays for the plan itself. READ
- Applying the user's Yes (an engine input that lowers goal money this cycle) is part 2, a later task. This task only computes and returns the suggestion. Split by /next, INFERRED as the right size.
- Tight rule (plan.ts:688-697, READ): `normalDay = floor(max(0, salaryAmount - billsPerMonth - goalMoney - emergencyBuffer) / daysBetween(cycle.start, cycle.end))`; `status = shortfall > 0 ? "short" : safeToSpendToday === 0 || safeToSpendToday * 2 < normalDay ? "tight" : "okay"`. `safeToSpendToday = max(0, floor(spending.left / daysLeft))` (plan.ts:663-664). `goalMoney` sums goal bucket targets.
- Goal buckets (plan.ts:421-441, READ): `goalBuckets = [...datedGoals (nearest deadline first), ...monthlyGoals (input order)]`. Each has `b.goal = { kind: "monthly" | "target", remaining, monthsLeft, neededPerMonth }`. Monthly goals have `monthsLeft: 1`. Cut order used elsewhere is `[...goalBuckets].reverse()` (late hold plan.ts:526, expense draw plan.ts:627), so monthly goals give first, then the latest-deadline dated goal.
- `b.left = b.planned - b.spent` is set for every bucket at plan.ts:648 (READ). goalStatus is built at plan.ts:724-739 from `b.left`.
- Plan type: types.ts:152-188 (READ). Has optional `lateHold?`; add the new field the same way. GoalStatus at types.ts:133-143.
- Money is whole paise (Int). `rs()` in plan.ts formats paise as "₹3,000" (paise shown only when not .00).
- Test helpers (packages/engine/src/__tests__/fixtures.ts, READ): `arjun(events?)` builds Arjun's PlanInput in paise; `plan(input, today)` builds and checks the invariant; `bucket(p, name)`. plan.test.ts "Monthly saving goal" group (plan.test.ts:261) has `savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }` and `withGoals(goals, salaryAmount?)`. Arjun on NOV_10 ("2026-11-10"): cycle 6 Nov to 7 Dec, daysLeft 27, bills ₹36,200 this cycle, Emergency money ₹2,000, Laptop goal ₹9,600 a month needed. READ (plan.test.ts:11-50, 261-300).
- Arjun's plain month is Tight with normalDay 0 (goals and bills take more than salary), so his plain data cannot test the line. Build test input with a higher salary so normalDay > 0 (e.g. `withGoals([...], salary)`); /do works out exact numbers and writes them in the test comments.
- Audit 029 finding 2 (docs/audits/029.md, READ): no test covers a monthly goal in the late-salary hold; code gives monthly goal first (reversed goalBuckets, plan.ts:526). Fold that test into this task. late.test.ts setup: OCT_31 = "2026-10-31", LATE = "2026-11-12", `withProfile({ nextSalaryDate: LATE }, base)`; existing hold test takes ₹4,000 from Laptop (late.test.ts:16-40). READ
- CLAUDE.md Commands line says the full suite is "98 tests, 7 files". Update the count when tests are added.

What to build:
1. types.ts: add to `Plan`:
   `goalSuggestion?: { amount: number; cuts: { goalId: string; name: string; kind: "monthly" | "target"; amount: number }[]; safeToSpendAfter: number; text: string }`
   Set only when status is "tight" and the suggestion amount is above 0.
2. plan.ts, after status is known:
   - line = `ceil(normalDay / 2)` paise a day. If line is 0, no suggestion (nothing to protect). Decided (Shahid, 6 Dec, PLAN section 6): this case gets a different "goal too big" message in its own later task, not in 030.
   - need = `line * daysLeft - spending.left`. If need <= 0, no suggestion.
   - Round need up to whole rupees (next multiple of 100 paise). Decided (Shahid, 6 Dec, docs/PLAN.md section 6): ₹2,345.60 shows as ₹2,346.
   - Take from goals in `[...goalBuckets].reverse()` order, each up to its `b.left`. A dated ("target") goal with `monthsLeft <= 1` is still offered, with a warning text (below). Decided (Shahid, 6 Dec, PLAN section 6). Stop when need is met or goals run out (a partial suggestion is fine).
   - `safeToSpendAfter = floor((spending.left + amount) / daysLeft)`.
   - Text: "Tight this month. " then one part per cut, joined with " ":
     monthly: `Put ₹X less into Savings this month?`
     target: `Put ₹X less into iPhone? The ₹X is spread over the months left.`
     target with monthsLeft <= 1: `Put ₹X less into iPhone? You'll be ₹X short on 7 Jan.` (the goal's deadline, same date format as other sentences, `fmt`). The goal bucket does not store its deadline today (plan.ts:421-431), so carry it from the clean goal.
   - Change no bucket, decision, status, headline or goalStatus.
3. Tests, written first and shown failing (plan.test.ts, new describe "Tight month goal suggestion"):
   a. Tight with one monthly goal: suggestion amount, cut from Savings, text, safeToSpendAfter >= line, buckets unchanged versus the same plan (planned and left equal).
   b. Tight with Savings and a dated goal where Savings alone is not enough: Savings first in full, then the dated goal; text has both parts in that order.
   c. Okay plan: no `goalSuggestion`. Short plan: no `goalSuggestion`.
   d. Tight but normalDay 0 (Arjun plain, NOV_10): no `goalSuggestion`.
   e. Dated goal with monthsLeft 1 is offered with the "You'll be ₹X short on [date]" text.
   f. Need rounded up to whole rupees.
4. late.test.ts: one new test, monthly goal plus Laptop in the late hold: the monthly goal gives first. Test only, no logic change. It may pass first; say so in the report.

Files likely touched:
- packages/engine/src/types.ts
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- packages/engine/src/__tests__/late.test.ts
- CLAUDE.md (test count only)

Done means:
- New plan.test.ts tests fail before the change (output pasted in report), pass after.
- No existing test edited.
- `Plan.goalSuggestion` exists and is set only when Tight with line > 0 and need > 0.
- No bucket, decision, status or headline changes for any existing test.
- late.test.ts has the monthly-goal hold test.
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/late.test.ts`, each other engine test file one by one, and `npm run typecheck`.

Out of scope:
- Applying the Yes (engine input that lowers goal money): part 2.
- Any app screen (apps/mobile), Home suggestion card, API.
- Changing the Tight rule, normalDay, goal order, late hold logic or next.ts.
- Short plans (status "short").
- The "goal too big" message when normalDay is 0 (own later task).
- "Move the goal date" option when a dated goal will be short on its date (Shahid, 6 Dec, PLAN section 6; later task).

Safety notes: engine logic change, so failing tests first (CLAUDE.md). No DB, no migrations, no installs, no secrets. Do not run `npm test`; run single files.

Open: none. All 3 questions answered by Shahid on 6 Dec (docs/PLAN.md section 6).

Status: accepted
