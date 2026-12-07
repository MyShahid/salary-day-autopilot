# 038: Engine: "goal too big" uses the plan's real numbers
Type: implementation
Goal: The "goal too big" message's `left` is computed from the same amounts the plan actually sets aside this payday, so the message and the goal bucket show the same number (e.g. ₹2,200, not ₹3,000); normalDay does not change. Failing tests first.

Context facts:
- Decision (Shahid, 7 Dec, docs/PLAN.md section 6, "New task before task 037"): new task before 037. Problem: `billsPerMonth` (plan.ts:740) uses a steady yearly share (amount / 12) and ignores money already set aside, while the plan uses the real catch-up set-aside (plan.ts:355-375). So the message can show a different amount than the buckets, or miss a "goal too big" warning. Task 037 waits until this task is done. READ
- Decision (Shahid, 7 Dec, option B, PLAN "normalDay decided"): only `leftForGoals` and the "goal too big" check change. `normalDay` keeps the steady yearly share, because it is the typical-month baseline for Tight. The comment at plan.ts:746 must stop saying the two always agree and say why they differ. READ
- Decision (Shahid, 7 Dec, at approval: "Keep your choice", PLAN "Left start decided"): "left" starts from `baseline` (the money the plan has at full salary, the same start as the goal buckets) minus the target of every need bucket (carry and bills) and Emergency money. READ
- Code today (plan.ts, READ):
  - plan.ts:328-330: `const available = openingBalance + salary + income;` and `const baseline = available + salaryGap;` ("What the plan would have had with the full salary").
  - plan.ts:456-457: `const order: Work[] = [...(carry ? [carry] : []), ...billBuckets, buffer, ...goalBuckets, spending];` and `const isNeed = (b: Work) => NEED_KINDS.has(b.kind);` NEED_KINDS (plan.ts:34) = carry, rent, emi, bill, card, yearly, living.
  - plan.ts:459-465: baseline loop funds `order` top down, each bucket `Math.min(b.target, pool)`, spending gets the rest. So goals get what is left of `baseline` after carry, bills and buffer targets.
  - plan.ts:548: a late-salary "hold" bucket can be spliced into `order` before spending. It is not a need and not the buffer.
  - plan.ts:738-744: comment "A normal day: the full salary minus every bill, goal money and Emergency money, spread over the cycle. // Yearly bills count as one month's share. Tight is below half of that, or nothing to spend." then `billsPerMonth = clean.bills.reduce((t, b) => t + (b.frequency === "yearly" ? Math.ceil(b.amount / 12) : b.amount), 0)`, `goalMoney = goalBuckets.reduce((t, b) => t + b.target, 0)`, `normalDay = Math.floor(Math.max(0, profile.salaryAmount - billsPerMonth - goalMoney - settings.emergencyBuffer) / daysBetween(cycle.start, cycle.end))`. Keep all of this unchanged.
  - plan.ts:745-749: comments "// ---- Goals bigger than what is left (message only, nothing moves) ----------------" and "// Same numbers as the normal day, so the two always agree. Equal is not too big.", then `const leftForGoals = Math.max(0, profile.salaryAmount - billsPerMonth - settings.emergencyBuffer);` and `if (goalMoney > leftForGoals) {`. `leftForGoals` is used only in goalTooBig (`leftWords`, `left:`). READ (grep: plan.ts:748, 749, 757, 760 only)
- Arjun (tests, fixtures.ts `arjun()`, cycle 6 Nov to 7 Dec, 10 Nov): bill targets this cycle add up to ₹36,200 = 3620000 (plan.test.ts:19-30: Rent 1500000, Bike EMI 600000, Money sent home 500000, Phone and internet 100000, Credit card 0, Bike insurance 120000, Groceries and commute 800000). Emergency money 200000. Today's `billsPerMonth` is ₹35,400 (Bike insurance counts as ₹400, plan.test.ts:460-461). READ
- Real Savings share, checked by a probe run in the task 037 /do session (probe deleted): salary 4040000 with only Savings (monthly 500000): Savings planned 220000. Salary 4120000: 300000. Salary 4500000: 500000 with spending 180000. READ (probe output)
- Tests in plan.test.ts describe "Goal too big" (line 687, READ). Helpers: `savings` (s1, monthly 500000), `laptop()` (g1, needs 960000 a month), `withGoals(goals, salaryAmount)`. Comment at lines 688-689: "Arjun on 10 Nov: bills a month ₹35,400, Emergency money ₹2,000. // Left = salary - ₹35,400 - ₹2,000. Laptop needs ₹9,600 a month." Expected values that change with the new rule (Left = baseline - ₹36,200 - ₹2,000; Arjun has no balance and no counted income, so baseline = salary):
  - a (line 699, Arjun 4500000): left 760000 -> 680000; text "...but only ₹6,800 is left after bills and Emergency money. Lower the goal or move its date."
  - b (line 710, 4500000): left 680000; text "Your goals need ₹14,600 a month, but only ₹6,800 is left after bills and Emergency money. Laptop ₹9,600: lower it or move its date. Savings ₹5,000: lower it or pause it this month."
  - f (line 743, "equal is not too big", 4700000): new left would be 880000, too big. Change salary to 4780000 (left exactly 960000) and its comment "Left ₹9,600 exactly: salary ₹47,800."
  - g (line 749): left 680000, text with "only ₹6,800".
  - k (line 793, 4040000): left 220000, text "Your Savings goal needs ₹5,000 a month, but only ₹2,200 is left after bills and Emergency money. Lower the goal or pause it this month." and its comment "Left ₹2,200: salary ₹40,400 - ₹38,200."
  - l (line 804): left 680000, text with "only ₹6,800".
  - c, d, e, h, i, j unchanged (c: 7000000 fits; d: 3000000 gives 0; others check names, buckets, warnings). READ (computed from the numbers above, INFERRED until run)
- Tests that must pass unchanged: plan.test.ts "Tight month goal suggestion" (line 459) and "Applying the goal suggestion" (line 579) (they prove normalDay did not move), "Pause a monthly goal" a to d (line 828), next.test.ts, late.test.ts, balance.test.ts, rules.test.ts. READ (grep: goalTooBig asserted only in plan.test.ts)
- All plan tests go through `fixtures.plan()`, which runs `checkInvariant`. READ (fixtures.ts)
- Money is whole paise (Int); amounts in text via `rs()`. READ (CLAUDE.md)
- CLAUDE.md says the full suite is 134 tests in 7 files. READ

Exact rules to build:
1. plan.ts: replace only the `leftForGoals` line: `leftForGoals = Math.max(0, baseline - (sum of target over buckets in order where isNeed(b) || b.kind === "buffer"))`. The "hold" bucket and goals are not counted. Nothing else in goalTooBig changes (`needed`, `goals`, the lines, the condition `goalMoney > leftForGoals`).
2. plan.ts: normalDay, billsPerMonth, goalMoney and the plan.ts:738-739 comment unchanged.
3. plan.ts:746 comment: replace "Same numbers as the normal day, so the two always agree. Equal is not too big." with a comment that says: left is what the plan really has for goals at full salary (bills' real set-aside this payday, e.g. a yearly bill catching up), so it matches the goal buckets; the normal day uses a steady yearly share instead, as a typical month for Tight, so the two can differ. Equal is not too big.
4. plan.test.ts "Goal too big": update the comment at 688-689 and the expected values listed above.

Files likely touched:
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- CLAUDE.md (test count only)

Done means:
- New tests written first and seen failing (report the count), in plan.test.ts describe "Goal too big":
  - m. ₹40,400 salary, Savings only: `goalTooBig.left` is 220000 and equals `bucket(p, "Savings").planned`.
  - n. Arjun's plain month: `goalTooBig.left` equals `bucket(p, "Laptop").planned` (680000).
  - o. ₹45,000 salary, one monthly goal Trip (id t1, monthlyAmount 760000, savedAmount 0): `goalTooBig` equals { needed: 760000, left: 680000, goals: [{ goalId: "t1", name: "Trip", kind: "monthly", perMonth: 760000, text: "Trip ₹7,600: lower it or pause it this month." }], text: "Your Trip goal needs ₹7,600 a month, but only ₹6,800 is left after bills and Emergency money. Lower the goal or pause it this month." } (today: no message).
  - p. ₹40,400 salary, Savings only, with Arjun's Roommate share made reliable (`isReliable: true`, ₹3,000 on 15 Nov, counted): no `goalTooBig`, Savings planned 500000 (counted income counts, as in the goal bucket).
- Changed expected values a, b, f, g, k, l as listed in Context facts, seen failing before the code change.
- "Tight month goal suggestion", "Applying the goal suggestion" and "Pause a monthly goal" tests pass unchanged.
- plan.ts:746 comment updated per rule 3; plan.ts:738-744 unchanged (show the diff lines).
- CLAUDE.md test count updated (count tests, do not run the full suite).
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npx vitest run packages/engine/src/__tests__/balance.test.ts`, `npx vitest run packages/engine/src/__tests__/rules.test.ts`, `npm run typecheck`.

Out of scope:
- normalDay, Tight rules, goalSuggestion.
- goalTooBig wording, lines or order.
- Task 037 (pause real amount, Custom split). Its test a numbers are re-checked after this task.
- Saved data, API, packages/shared, apps/mobile.

Safety notes:
- Engine logic change: only with the failing tests above first (CLAUDE.md rule).
- No DB, no Prisma, no migrations, no seeds, no .env.
- Single test files only; do not run the full suite.

Status: accepted
