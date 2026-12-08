# 040: Engine: Pause can send the money to goals that are short, then spending money (step 3d, part 3)
Type: implementation
Goal: A pause can choose "to goals that are short": the freed money fills short goals (top goal first), and the rest goes to spending money, with the same pause lines as a split. Failing tests first.

Context facts:
- Decision (Shahid, 7 Dec, docs/PLAN.md section 6 "Where paused money goes"): the user picks where paused money goes: (A) to spending money, (B) to goals that are short, then spending money, or Custom. READ
- "Default decided" (PLAN section 6): the Pause screen starts with Spending money. So no choice = spending money, as today. READ
- Split of step 3d: part 1 = task 036 (to spending money), part 2 = task 037 (real amount + Custom split), task 039 (pause with a late salary). This task = part 3, choice (B). READ (docs/tasks/037 and 039)
- Goal order (task 034, PLAN section 6 "Decided (Shahid, 7 Dec, option A)"): goals are funded top down, 1 is the top, the bottom goal gives first. READ
- Decided (Shahid, 8 Dec, approved this task; option A for (2), PLAN section 6 "To goals that are short, decided"): (1) "short" = a goal whose planned is below its target at the moment the pause frees its money (after the baseline and salary-short cuts, before the late hold). (2) Several short goals: top goal filled first, then the next, like normal funding. (3) Input: a new optional `to` field on a pause, `"spending" | "short_goals"`. If a `split` is also given, the split is used and `to` is ignored, no warning. A `to` value that is not one of the two: pause kept, all to spending money, warning "Your choice for NAME was skipped, so its money stays in spending money."
- Today's pause code (plan.ts, READ, lines about 529-578, "Paused goals" block): for each paused goal in goal order, freed = its planned; planned and target set to 0. With a split: `parts` per goal = `Math.min(asked, g.target - g.planned)` (capped at gap), then bottom goal gives back if parts > freed; `toSpending = freed - toGoals`; goal parts added to `g.planned`, toSpending to `spending.planned`; stored in `pauseMoves.set(b, { freed, toSpending, parts })`. The late hold comes right after (`fromSpending` computed after this block).
- Pause lines (plan.ts about 609-650, READ, task 039): built after the hold from `pauseMoves`. Order: bills, spending money, then goals in goal order; first line full, rest short. Full spending line: "Paused your NAME goal this month, so ₹S stays in spending money. It starts again on DATE." Short: "₹S of it stays in spending money." Full goal line: "Paused your NAME goal this month, so ₹X goes to your GOAL goal. It starts again on DATE." Short: "₹X of it went to your GOAL goal." So the new choice only needs to fill `parts`; the lines come for free.
- Input today: types.ts lines 36-44, `goalPauses?: { goalId; cycleStart; split?: {...} | null }[] | null`. validate.ts lines 308-341 cleans it; `CleanInput["profile"].goalPauses` type at validate.ts:69; `cleanSplit` at validate.ts:311. READ
- Tests to reuse (plan.test.ts describe "Pause a monthly goal", READ in task 037): `savings` (s1, monthly 500000), `laptop()` (g1, dated, target 960000 a month), `withGoals(goals, salary, events)`, `withPauses(input, goalPauses)`, `NOV_CYCLE = "2026-11-06"`, `plan()`, `bucket()`, `NOV_10`. Arjun's cycle 6 Nov to 7 Dec, so pause lines end "It starts again on 7 Dec." "S1, L2" = Savings `priority: 1`, Laptop `priority: 2`. Trip = `{ id: "t1", name: "Trip", monthlyAmount: 200000, savedAmount: 0, priority: 3 }`.
- Numbers from the task 037 probe (no pause, plan on NOV_10; READ in task 037, INFERRED still true after 038 and 039 because tests a to i still pass with them):
  - Savings only, 4500000: Savings 500000, spending 180000. No short goal.
  - S1, L2, 4500000: Savings 500000, Laptop 180000 (gap 780000).
  - S1, L2, 5180000: Savings 500000, Laptop 860000 (gap 100000).
  - S1, L2, Trip, 4120000: Savings 300000, Laptop 0, Trip 0.
- Money is whole paise (Int); amounts in sentences via `rs()`. READ (CLAUDE.md)

Exact rules to build:
1. types.ts: add optional `to?: "spending" | "short_goals" | null` to each goalPauses entry. Doc comment: "Where the freed money goes when there is no split: spending money (default) or goals that are short, top goal first, then spending money."
2. validate.ts: clean `to`. Missing or null = "spending". Not one of the two: keep the pause, `to` = "spending", warning "Your choice for NAME was skipped, so its money stays in spending money." Add `to` to the CleanInput goalPauses type.
3. plan.ts, "Paused goals" block: when there is no split and `to` is "short_goals": for each goal in goal order (top first, skipping paused goals, their gap is 0), part = min(gap, money left of freed), where gap = `g.target - g.planned`. Fill `parts` with these. The rest = toSpending. No warnings. With a split: the split rules from 037, `to` ignored.
4. Pause lines, hold, goalStatus: unchanged code; they read `pauseMoves`.

Files likely touched:
- packages/engine/src/types.ts
- packages/engine/src/validate.ts
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- CLAUDE.md (test count only)

Done means:
- New tests written first and seen failing (report the count), plan.test.ts describe "Pause a monthly goal". Numbers are hand-worked (INFERRED); if the engine gives other numbers, stop and report, do not change the expectations.
  - o. S1, L2, 4500000, `to: "short_goals"`: Laptop 680000, Savings 0/0, spending +0 against the no-pause plan. Decisions from goal:s1, exactly one: `{ kind: "cut", amount: 500000, from: "goal:s1", to: "goal:g1", sentence: "Paused your Savings goal this month, so ₹5,000 goes to your Laptop goal. It starts again on 7 Dec." }`. No warning.
  - p. S1, L2, 5180000, `to: "short_goals"`: Laptop 960000, spending +400000. Decisions from goal:s1, exactly: "Paused your Savings goal this month, so ₹4,000 stays in spending money. It starts again on 7 Dec." (to spending, 400000), then "₹1,000 of it went to your Laptop goal." (to goal:g1, 100000).
  - q. S1, L2, Trip, 4120000, `to: "short_goals"`: top goal first, so Laptop 300000, Trip 0, spending +0. One decision: "Paused your Savings goal this month, so ₹3,000 goes to your Laptop goal. It starts again on 7 Dec."
  - r. Savings only, 4500000, `to: "short_goals"`: no short goal, same buckets and decision as test e ("Paused your Savings goal this month, so ₹5,000 stays in spending money. It starts again on 7 Dec.").
  - s. S1, L2, 4500000, `to: "short_goals"` plus split spending 500000 + no goals: split used, Laptop stays 180000, spending +500000, no warning.
  - t. S1, L2, 4500000, `to: "somewhere"`: pause kept, all to spending money (Laptop 180000), warning "Your choice for Savings was skipped, so its money stays in spending money."
- Existing plan.test.ts (a to i), late.test.ts (j to n) and next.test.ts pass unchanged.
- All plans built through `fixtures.plan()` so `checkInvariant` runs.
- CLAUDE.md test count updated (count tests, do not run the full suite).
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, `npm run typecheck`.

Out of scope:
- New tests for "short goals" with a late salary (the hold code is unchanged; 039 test m covers goal parts with a hold).
- Two paused goals together (audit 039 Watch), Move date (3e), goal reached (3f).
- Pause line wording, goalTooBig, tight suggestion.
- Saved data, API, packages/shared zod, apps/mobile.

Safety notes:
- Engine logic change: only with the failing tests above first (CLAUDE.md rule).
- No DB, Prisma, migrations, seeds or .env.
- Single test files only; do not run the full suite.

Status: approved
