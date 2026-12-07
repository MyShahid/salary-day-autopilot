# 037: Engine: Pause frees the real money, and the Custom split (step 3d, part 2)
Type: implementation
Goal: A paused monthly goal frees only the money it really had this cycle (₹3,000, not ₹5,000), the pause sentence and decision say that real amount, and the user can split it with a Custom split (spending money plus goals) that must add up exactly. Failing tests first.

Context facts:
- Decision (Shahid, 7 Dec, option A, docs/PLAN.md section 6 "Pause amount decided"): the pause message and its decision amount use the money that really moves, not the goal's monthly amount. Example: Savings ₹5,000 a month, only ₹3,000 left: "Paused your Savings goal this month, so ₹3,000 stays in spending money. It starts again on 7 Dec." With enough money it still says ₹5,000. READ
- Decision (Shahid, 7 Dec, "Ok" to option A, docs/PLAN.md section 6 "Custom split total decided"): the Custom split boxes must add up to this real amount (e.g. Spending money ₹2,000 + Laptop ₹1,000 = ₹3,000), not ₹5,000. Built in this task. READ
- Decision (docs/PLAN.md section 6 "Custom decided", option A): Custom is a split the user types, one box for spending money and one per goal; the engine checks it adds up exactly. "Default decided": Spending money is the default. READ
- Split of step 3d: part 1 = task 036 (pause, all to spending money, done). This task = real amount + Custom split. Part 3 (next task) = "to goals that are short, then spending money" (option B in "Where paused money goes"). READ (this file; PLAN "Step 3 split into tasks" has 3d as one step).
- Today (task 036, READ plan.ts about lines 436-446): a paused monthly goal is built with target 0, so the baseline loop never gives it money. Its share flows down the order to whatever is below it: goals below it first, then spending money. So if Savings has priority 1 (above Laptop) and Laptop is short, pausing Savings today feeds Laptop, yet the sentence says "stays in spending money". This task fixes that by moving the pause later (rule 3).
- Today's pause decision (plan.ts about lines 600-610, READ): inside the "What was set aside" loop, `reserveDecisions.push({ kind: "cut", amount: b.goal!.neededPerMonth, from: b.id, to: "spending", sentence: \`Paused your ${b.name} goal this month, so its ${rs(b.goal!.neededPerMonth)} stays in spending money. It starts again on ${fmt(cycle.end)}.\` })` then `continue`.
- Order of steps in planCycle (plan.ts, READ): baseline allocation top down (about line 462) -> salary-short cuts bottom up (about 473) -> late-salary hold takes spending, then goals bottom first (about 526) -> user's Yes `goalCuts` (about 556-571, takes `Math.min(c.amount, b.planned)` from the goal into `spending.planned`, warning "You chose to put ₹X less into NAME, but only ₹Y was set aside for it, so ₹Y was moved.") -> "What was set aside" sentences loop (about 574) -> expenses drawn (about 654) -> `goalMoney = goalBuckets.reduce((t, b) => t + b.target, 0)` (line 741) feeding normal day and `goalTooBig` (lists only goals with `target > 0`).
- `decide()` (plan.ts:202) drops amounts of 0. Decision kinds: "count_income" | "skip_income" | "already_paid" | "reserve" | "cut" | "cover_expense" | "shortfall" (types.ts:129). READ
- `checkInvariant` (invariant.ts, READ): every non-spending bucket needs `planned <= target`; buckets add up to money available; decisions need positive whole amounts and sentences without "%", "NaN", "undefined", "null". So a goal can take split money only up to its gap (target - planned).
- Input today (types.ts:32-36, READ): `goalPauses?: { goalId: string; cycleStart: Date | ISODate }[] | null;`. validate.ts about lines 308-321 cleans it (warnings: "Pause N was skipped because that goal wasn't found.", "Pause for NAME was skipped because only a monthly saving goal can be paused.", "Pause for NAME was skipped because its month isn't a valid date."; same goal and cycle twice kept once). `CleanInput["profile"].goalPauses` type in validate.ts.
- goalStatus for a paused goal: `onTrack: true`, text "paused this month" (plan.ts about 836-847). Keep. READ
- Tests to reuse (plan.test.ts describe "Pause a monthly goal", about line 828, READ): helpers `savings` (s1, monthly 500000), `laptop()` (g1, dated), `withGoals(goals, salary, events)`, `withPauses(input, goalPauses)`, `NOV_CYCLE = "2026-11-06"`, `plan()`, `bucket()`, `NOV_10`, `ev()`. Arjun's cycle is 6 Nov to 7 Dec (6 Dec is a Sunday). `withGoals([savings, laptop()], 4500000)` makes goals too big with Laptop above Savings by default (Savings planned 0, Laptop 680000).
- Salaries for this task's tests, from a probe of the engine at HEAD 104b6f4 (7 Dec, plan on NOV_10, no pauses, today's code). READ (probe run). Laptop = `laptop()` (target 960000 a month). "S1, L2" = Savings `priority: 1`, Laptop `priority: 2`. Spending money is 0 in every row below unless a spending number is given.
  - Savings only: 3820000 -> Savings 0. 4040000 -> 220000 (₹2,200, task 038 test m; NOT ₹3,000). 4070000 -> 250000. 4120000 -> 300000 (₹3,000). 4300000 -> 480000. 4320000 -> 500000 (first salary with the full ₹5,000, no goalTooBig). 4500000 -> 500000, spending 180000.
  - S1, L2: 4070000 -> Savings 250000, Laptop 0. 4120000 -> Savings 300000, Laptop 0 (gap 960000). 4500000 -> Savings 500000, Laptop 180000 (short). 5180000 -> Savings 500000, Laptop 860000 (gap 100000).
  - Without Savings (or Savings with target 0, as task 036 builds a pause today), Laptop gets 680000 at 4500000. So test f fails today. INFERRED from the default-order row (Savings 0, Laptop 680000).
  - S1, L2 plus `trip = { id: "t1", name: "Trip", monthlyAmount: 200000, savedAmount: 0, priority: 3 }`: 4070000 -> Savings 250000, Laptop 0, Trip 0 (gap 200000). 4120000 -> Savings 300000, Laptop 0, Trip 0.
  - Tests b, c, d keep their salaries in code: b 4040000 (still too big at ₹2,200, so it still passes), c 4500000, d 4500000 and 7000000.
- Test a today expects amount 500000 and sentence "...so its ₹5,000 stays in spending money. It starts again on 7 Dec." This task changes that expectation (decided wording change). Tests b, c, d must pass unchanged.
- Goal priority: optional `priority` on a goal, 1 is the top (task 034). READ (PLAN, plan.ts `userOrder`)
- Money is whole paise (Int). Amounts in sentences via `rs()`. READ (CLAUDE.md)

Exact rules to build:
1. types.ts: add an optional `split` to each goalPauses entry: `{ goalId: string; cycleStart: Date | ISODate; split?: { spending: number; goals: { goalId: string; amount: number }[] } | null }`. Doc comment: "Where the freed money goes. Leave out for all to spending money. Must add up exactly to the money the goal really had this cycle."
2. validate.ts: clean `split` per pause. Bad split (not an object, `spending` not whole paise >= 0, a goals entry not an object, an unknown goal, the paused goal itself, an amount not whole paise > 0): keep the pause, drop the split, warning "Your split for NAME was skipped, so its money stays in spending money." Same goal twice in one split: amounts added. Missing `goals` = empty list. Two pauses for the same goal and cycle: keep the first (with its split), no warning (as today).
3. plan.ts: a paused monthly goal keeps its normal target through the baseline, salary-short cuts and late hold (remove the target-0 build). New step after the late hold and BEFORE the goalCuts step: for each paused goal (goal order), freed = its `planned` at that moment; set its planned and target to 0. Then, per pause: no split = all freed to `spending.planned`. With a split (decided 7 Dec, Claude picked B on Shahid's word, PLAN section 6 "Split changes later"): first cap each goal amount at that goal's gap (`target - planned`; a paused goal's gap is 0), the cut part goes to spending, warning "Your split for NAME gave GOAL more than it still needs, so ₹X of it stays in spending money.". Then if goal parts add up to more than freed, take back from the goal parts bottom goal first until they fit, and spending gets 0. Spending part = freed - goal parts (so it absorbs any change, up or down). If the split's total (`spending + sum(goals)`) was not equal to freed, warning "Your split for NAME was for ₹X, but it had ₹Y this month, so spending money got ₹Z." Add each goal part to that goal's planned and the spending part to spending.
4. Decisions, one per destination with amount > 0 (none when freed is 0; goalStatus still says "paused this month"):
   - spending: kind "cut", from the paused goal's bucket id, to "spending", sentence "Paused your Savings goal this month, so ₹3,000 stays in spending money. It starts again on 7 Dec."
   - each goal, in goal order after the spending line: kind "cut", from the paused goal's id, to that goal's bucket id, short sentence "₹1,000 of it went to your Laptop goal."
   - If the spending part is 0, the FIRST goal line is full instead: "Paused your Savings goal this month, so ₹3,000 goes to your Laptop goal. It starts again on 7 Dec."; later goal lines stay short.
   (Decided, Shahid, 7 Dec, option B, PLAN section 6 "Split goal line decided".) Amounts via `rs()`, date `fmt(cycle.end)`.
5. A goal that gets split money keeps its normal "Put ₹X towards your Laptop goal." sentence with the new planned. No extra sentence.
6. A goalCuts Yes on a paused goal: as today (planned is 0 by then, today's "only ₹0" warning).

Files likely touched:
- packages/engine/src/types.ts
- packages/engine/src/validate.ts
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- CLAUDE.md (test count only)

Done means:
- New and changed tests written first and seen failing (report the count). In plan.test.ts describe "Pause a monthly goal":
  - a (changed): Savings only, salary 4120000 (so Savings really has ₹3,000), amount 300000, sentence "Paused your Savings goal this month, so ₹3,000 stays in spending money. It starts again on 7 Dec."
  - e. Savings only, salary 4500000 (Savings gets the full ₹5,000): one decision, amount 500000, "Paused your Savings goal this month, so ₹5,000 stays in spending money. It starts again on 7 Dec."
  - f. S1, L2, salary 4500000 (Laptop short at 180000): pausing Savings (no split) leaves Laptop at 180000, the same as without the pause; spending money gets +500000.
  - g. S1, L2, salary 4120000 (freed 300000, Laptop gap 960000):
    - Split spending 200000 + Laptop 100000: Laptop planned 100000, spending +200000, decisions "Paused your Savings goal this month, so ₹2,000 stays in spending money. It starts again on 7 Dec." then "₹1,000 of it went to your Laptop goal.", no warning.
    - Split spending 0 + Laptop 300000: Laptop planned 300000, one decision "Paused your Savings goal this month, so ₹3,000 goes to your Laptop goal. It starts again on 7 Dec.", no spending line, no warning.
  - h. Split changes and bad splits:
    - Less freed: S1, L2, salary 4070000 (freed 250000), split spending 200000 + Laptop 100000: Laptop 100000, spending +150000, warning "Your split for Savings was for ₹3,000, but it had ₹2,500 this month, so spending money got ₹1,500."
    - Freed less than the goal parts: S1, L2 plus Trip, salary 4070000 (freed 250000), split spending 0 + Laptop 200000 + Trip 100000: Trip cut first, so Laptop 200000, Trip 50000, spending +0. Decisions "Paused your Savings goal this month, so ₹2,000 goes to your Laptop goal. It starts again on 7 Dec." then "₹500 of it went to your Trip goal.", warning "Your split for Savings was for ₹3,000, but it had ₹2,500 this month, so spending money got ₹0."
    - More freed: S1, L2, salary 4120000 (freed 300000), split spending 200000 + Laptop 50000: Laptop 50000, spending +250000, warning "Your split for Savings was for ₹2,500, but it had ₹3,000 this month, so spending money got ₹2,500."
    - More than the gap: S1, L2, salary 5180000 (freed 500000, Laptop gap 100000), split spending 200000 + Laptop 300000: Laptop +100000 (to 960000), spending +400000, warning "Your split for Savings gave Laptop more than it still needs, so ₹2,000 of it stays in spending money." No "was for" warning (split total equals freed).
    - Bad split: S1, L2, salary 4120000, each of: unknown goal, the paused goal itself, spending -100: pause kept, all 300000 to spending, warning "Your split for Savings was skipped, so its money stays in spending money."
  - i. Savings only, salary 3820000 (Savings 0, freed 0): no pause decision, goalStatus "paused this month".
- b, c, d and next.test.ts pause test pass unchanged.
- All plan tests go through `fixtures.plan()` so `checkInvariant` runs.
- CLAUDE.md test count updated (count tests, do not run the full suite).
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npm run typecheck`.

Out of scope:
- "To goals that are short, then spending money" choice (next task, 3d part 3).
- Pausing a dated goal, Move date (3e), goal reached (3f).
- goalTooBig and tight suggestion wording.
- Saved data, API, packages/shared zod, any apps/mobile screen.

Safety notes:
- Engine logic change: only with the failing tests above first (CLAUDE.md rule).
- No DB, no Prisma, no migrations, no seeds, no .env.
- Single test files only; do not run the full suite.

Status: accepted
