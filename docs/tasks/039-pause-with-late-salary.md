# 039: Engine: A paused goal with a late salary: the hold never takes the paused money twice, messages agree
Type: implementation
Goal: A paused monthly goal frees its money BEFORE the late hold, the hold never takes from a paused goal, and the pause line says plainly when its money went to bills because the salary is late. Failing tests first, with the exact sentences.

Context facts:
- Request (Shahid, 7 Dec, docs/PLAN.md section 6 "Pause with a late salary, task added"): "test a paused goal together with a late salary. Tests first. Check the freed money is not also taken by the late hold, and the messages do not contradict each other." READ
- Decision (Shahid, 7 Dec, option A, PLAN section 6 "Pause order decided"): pause first, then the late hold. The hold never takes from a paused goal. READ
- Decision (Shahid, 7 Dec, PLAN section 6 "Task 037 rule 3 replaced"): freed = the paused goal's planned after the baseline and salary-short cuts, before the late hold (037 rule 3 said after the late hold). READ
- Decision (Shahid, 7 Dec, PLAN section 6 "Pause message decided"): the message says plainly where the paused money went. Shahid's example: "Savings is paused. Its ₹5,000 went to bills due 10 Nov because your salary is late." READ
- Claude suggestions in this task, confirmed only when Shahid approves it (PLAN section 6, "Open" under "Pause message decided"): the "It starts again on DATE." ending; spending money from before the pause pays the hold first; the part-to-bills sentence and the short "stays in spending money" line; split goal money taken by the hold keeps today's goal line. READ
- Depends on task 037 (pause real amount and Custom split), done-pending-audit and NOT committed at the time of writing. Do this task only after 037 is accepted and committed. READ (git status, 7 Dec)
- Order of steps in planCycle today, with 037 (plan.ts, READ): baseline top down -> salary-short cuts bottom up -> late hold (`const fromSpending = hold ? Math.min(spending.planned, hold.amount) : 0;` is computed just BEFORE the hold block, then goals give bottom first unless `lateSalaryKeepGoals`) -> "Paused goals" block (037: freed = goal's planned at that moment, set planned and target to 0, then split or all to spending money) -> goalCuts -> "What was set aside" sentences.
- Late hold sentence wording today (plan.ts "What was set aside", READ): with no goal money, full: "Kept ₹X of this month's spending money for NAMES (due DATES), because your salary comes on DATE."; partial: "Kept ₹X of this month's spending money towards the ₹T for NAMES (due DATES), because your salary comes on DATE.". With goal money: "Kept ₹X for NAMES (due DATES), because your salary comes on DATE: [₹S of this month's spending money and ]₹G from your NAME goal[s]. Your Emergency money pays the other ₹B." A goal the hold took from gets "Put ₹P towards your NAME goal. ₹G less than planned, kept for bills before your late salary on DATE.".
- Test setup (late.test.ts, READ): `OCT_31 = "2026-10-31"`, `LATE = "2026-11-12"`, `withProfile(extra, base = arjun())`. Cycle 7 Oct to 6 Nov (pause `cycleStart: "2026-10-07"`, pause sentence ends "It starts again on 6 Nov."). Money sent home ₹5,000 and Phone and internet ₹1,000 are due 10 Nov, so the hold amount is 600000. Emergency money 200000. Laptop = `arjun().goals[0]`, needs 800000 this cycle. Savings = `{ id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }`. "S1, L2" = Savings `priority: 1`, Laptop `priority: 2`.
- Probe at the 037 code (Claude, 7 Dec, temporary test file, deleted after; READ). All late (nextSalaryDate LATE), Savings paused unless said:
  - S1, L2, salary 5000000, default: Savings 0/0, Laptop 304000, hold 400000/600000 from Laptop, spending 500000. Hold "...: ₹4,000 from your Laptop goal. Your Emergency money pays the other ₹2,000." and "Paused your Savings goal this month, so ₹5,000 stays in spending money." CONTRADICTS: Laptop gives ₹4,000 while ₹5,000 sits in spending money.
  - S1, L2, salary 4500000, default: Laptop 0 (gave 204000), Savings gave 196000 to the hold, then freed 304000 to spending. Hold names "your Laptop and Savings goals" while Savings is paused.
  - Savings only, salary 4500000, `lateSalaryKeepGoals: true`: hold 204000/600000 (spending only), then pause adds 500000 to spending money (spending 500000). Bills short while spending money has ₹5,000.
  - Savings only, salary 4500000, default: hold "₹2,040 of this month's spending money and ₹1,960 from your Savings goal", pause "so ₹3,040 stays in spending money".
  - S1, L2, salary 6000000, default: Laptop 800000, hold 600000/600000 from spending, spending 804000, pause ₹5,000 to spending. No contradiction.
  - Not paused, for comparison: S1, L2, 5000000, `lateSalaryKeepGoals: true`: Savings 500000, Laptop 704000, spending 0. Savings only 4500000 baseline: Savings 500000, spending 204000.
- Money is whole paise (Int); amounts in sentences via `rs()`. READ (CLAUDE.md)

Exact rules to build:
1. plan.ts: move the "Paused goals" block (037) to run after the salary-short cuts and BEFORE the late hold. Freed = the paused goal's planned at that point. Split rules from 037 unchanged (cap at gap, bottom goal gives back, spending part = freed - goal parts, same warnings). Spending parts and goal parts are added to the buckets there, as today.
2. Compute `fromSpending` after the pause block, so the hold sees the freed money in spending money. The hold then takes spending money first, then goals bottom first (unless `lateSalaryKeepGoals`), as today. A paused goal has planned 0, so the hold never takes from it and never names it.
3. Which spending money the hold used: spending money that was there before the pauses gives first, then the paused goals' spending parts, bottom paused goal first. For each paused goal: toBills = the part of its spending part the hold used; stays = spending part - toBills.
4. Pause decisions are built after the hold (they need toBills). One per destination with amount > 0, order: bills, then spending money, then goals in goal order. The first line is full, the rest short. DATE = `fmt(cycle.end)`. DUE = `joinWords` of the unique `fmt(dueDate)` of `hold.bills` (same as the hold sentence).
   - toBills > 0 (kind "cut", to "hold"): if toBills equals freed: "NAME is paused. Its ₹F went to bills due DUE because your salary is late. It starts again on DATE." Otherwise: "NAME is paused. ₹B of its ₹F went to bills due DUE because your salary is late. It starts again on DATE."
   - stays > 0 (kind "cut", to "spending"): short "₹S of it stays in spending money." When it is the first line, 037's full line: "Paused your NAME goal this month, so ₹S stays in spending money. It starts again on DATE."
   - goal parts: 037's lines unchanged ("₹X of it went to your GOAL goal." short; full "Paused your NAME goal this month, so ₹X goes to your GOAL goal. It starts again on DATE." when first).
   - No late hold, or toBills is 0: exactly the 037 decisions (037 tests a to i unchanged).
5. Hold sentence and goal sentences: wording unchanged. A goal the hold takes split money from keeps today's "₹G less than planned, kept for bills before your late salary on DATE." line.

Files likely touched:
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/late.test.ts
- CLAUDE.md (test count only)

Done means:
- New tests written first and seen failing (report the count), in late.test.ts, new describe "Paused goal with a late salary". Numbers below are hand-worked for option A (INFERRED); if the engine gives other numbers, stop and report, do not change the expectations.
  - j. S1, L2, salary 5000000, default: Laptop planned 704000 (same as not paused with Keep goal money); Savings target 0, planned 0; hold planned 500000, target 600000; spending 0; `lateHold` = `{ fromSpending: 500000, fromGoals: [] }`. Decisions from goal:s1, exactly: `[{ kind: "cut", amount: 500000, from: "goal:s1", to: "hold", sentence: "Savings is paused. Its ₹5,000 went to bills due 10 Nov because your salary is late. It starts again on 6 Nov." }]`. Laptop sentence "Put ₹7,040 towards your Laptop goal." Hold sentence "Kept ₹5,000 of this month's spending money towards the ₹6,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov." `buildNextSalaryPlan` on the same input passes `checkInvariant`.
  - k. Savings only, salary 4500000, `lateSalaryKeepGoals: true`: spending before the pause 204000, freed 500000, hold takes 600000: 204000 old spending, then 396000 of Savings' money. Hold 600000/600000, spending 104000, `lateHold` = `{ fromSpending: 600000, fromGoals: [] }`. Hold sentence "Kept ₹6,000 of this month's spending money for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov." Decisions from goal:s1, exactly: `[{ kind: "cut", amount: 396000, from: "goal:s1", to: "hold", sentence: "Savings is paused. ₹3,960 of its ₹5,000 went to bills due 10 Nov because your salary is late. It starts again on 6 Nov." }, { kind: "cut", amount: 104000, from: "goal:s1", to: "spending", sentence: "₹1,040 of it stays in spending money." }]`.
  - l. Savings only, salary 4500000, default: same buckets, lateHold and decisions as k.
  - m. S1, L2, salary 4500000, default, split spending 0 + Laptop 500000: Laptop 304000 (204000 + 500000 split, then 400000 to the hold), hold 400000/600000, `lateHold.fromGoals` = `[{ goalId: "g1", name: "Laptop", amount: 400000 }]`, spending 0. Decisions from goal:s1, exactly one: "Paused your Savings goal this month, so ₹5,000 goes to your Laptop goal. It starts again on 6 Nov." (to goal:g1, 500000). Laptop: "Put ₹3,040 towards your Laptop goal. ₹4,000 less than planned, kept for bills before your late salary on 12 Nov." Hold: "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹4,000 from your Laptop goal. Your Emergency money pays the other ₹2,000." No split warning.
  - n. S1, L2, salary 6000000, default: spending before the pause 904000 covers the hold, so Savings' money stays in spending money. Laptop 800000, hold 600000/600000 from spending, spending 804000. Decisions from goal:s1, exactly one: "Paused your Savings goal this month, so ₹5,000 stays in spending money. It starts again on 6 Nov." (to spending, 500000).
  - In every test above: no hold sentence contains "Savings", `lateHold.fromGoals` never lists s1, and the only decisions with `from: "goal:s1"` are the pause lines listed for that test. Savings' money is counted once: sum of the goal:s1 decision amounts = freed (500000 in j, k, l, m, n).
- Existing late.test.ts, next.test.ts and plan.test.ts tests pass unchanged (037 tests a to i included).
- All plans built through `fixtures.plan()` so `checkInvariant` runs.
- CLAUDE.md test count updated (count tests, do not run the full suite).
- Verify with: `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, `npm run typecheck`.

Out of scope:
- Hold and goal sentence wording (only the new pause lines in rule 4).
- "To goals that are short" pause choice (3d part 3).
- Late hold rules for goals that are not paused.
- Saved data, API, apps/mobile.

Safety notes:
- Engine logic change: only with the failing tests above first (CLAUDE.md rule).
- No DB, Prisma, migrations, seeds or .env.
- Single test files only; do not run the full suite.

Status: proposed
