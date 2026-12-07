# 033: Engine: "goal too big" message when goals need more than the salary leaves (step 3, part 1)
Type: small change
Goal: When bills, Emergency money and goal money together need more than the salary, the plan returns a `goalTooBig` message that says how much the goals need and how much is left, and tells the user to lower the goal or move its date. Failing test first.

Context facts:
- Decision (Shahid, 6 Dec, docs/PLAN.md section 6, "Goals bigger than what is left"): when bills, Emergency money and goals add up to more than the salary (a normal day is ₹0), no "Put ₹X less" suggestion. Show a different message instead, e.g. "Your Laptop goal needs ₹9,600 a month, but only ₹8,600 is left after bills. Lower the goal or move its date." Own small engine task after task 030. READ
- Task order (docs/PLAN.md section 6, "Task order, decided (Shahid, 6 Dec)"): step 3 is "Engine: goal too big message and Move date". Step 3 is too big for one task (it also holds Move date, goal date already passed, goal reached, day before the goal's date, [Add from spending] amount). This task is only part 1, the message. READ
- Today's code, packages/engine/src/plan.ts:718-726 (normal day): READ
  ```ts
  const billsPerMonth = clean.bills.reduce((t, b) => t + (b.frequency === "yearly" ? Math.ceil(b.amount / 12) : b.amount), 0);
  const goalMoney = goalBuckets.reduce((t, b) => t + b.target, 0);
  const normalDay = Math.floor(
    Math.max(0, profile.salaryAmount - billsPerMonth - goalMoney - settings.emergencyBuffer) / daysBetween(cycle.start, cycle.end),
  );
  ```
  Use the same `billsPerMonth`, `goalMoney` and `settings.emergencyBuffer` so the message and the normal day always agree. "Left" = `profile.salaryAmount - billsPerMonth - settings.emergencyBuffer` (can be 0 or less; then say ₹0 is left). Too big when `goalMoney > left`. Equal is not too big. INFERRED (design for this task)
- Goal bucket `target`: a dated goal's target is `neededPerMonth = ceil(remaining / max(1, monthsLeft))` (plan.ts:427-431); a monthly goal's target is `monthlyAmount` (plan.ts:438). A finished goal (remaining 0) has target 0. READ
- Tight suggestion (plan.ts:737-767) already gives nothing when `line` is 0 (normal day ₹0), so no change is needed there; test d in plan.test.ts ("no suggestion when Tight but a normal day is ₹0 (Arjun's plain month)") must still pass. READ
- Return shape: add an optional field to `Plan` in types.ts (next to `goalSuggestion`, types.ts:198), e.g. `goalTooBig?: { needed: number; left: number; goals: { goalId: string; name: string; kind: "monthly" | "target"; perMonth: number }[]; text: string }`, all money in paise. Spread it into the return like `goalSuggestion` (plan.ts:843). INFERRED (design for this task)
- Arjun's sample (packages/engine/src/__tests__/plan.test.ts:459-470, "Tight month goal suggestion" describe): on 10 Nov (`NOV_10`), bills a month for the normal day ₹35,400 (Bike insurance counts as ₹400), Emergency money ₹2,000, salary ₹45,000, Laptop ₹48,000 left by 1 Apr 2027 = ₹9,600 a month over 5 paydays. So left = ₹45,000 - ₹35,400 - ₹2,000 = ₹7,600; Laptop needs ₹9,600: too big. `withGoals(goals, salaryAmount, events)` and `savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }` are in that describe. READ
- Sentence words: Shahid's example says "after bills"; this engine's left also takes away Emergency money, so the text says "after bills and Emergency money". Money via the existing `rs()` helper in plan.ts (whole rupees shown when no paise). Single goal: "Your Laptop goal needs ₹9,600 a month, but only ₹7,600 is left after bills and Emergency money. Lower the goal or move its date." INFERRED (wording picked by Claude, Shahid can change it)
- Several goals, decided (Shahid, 7 Dec, option A, docs/PLAN.md section 6 "Goal too big with several goals"): one message for all goals, goals listed in plan order (same order as `goalBuckets`: dated goals first, then monthly). Text: "Your goals need ₹14,600 a month (Savings ₹5,000, Laptop ₹9,600), but only ₹7,600 is left after bills and Emergency money. Lower a goal or move a date." Use the plan's goal order for the list in brackets; write the test from what `goalBuckets` order really is (check plan.ts, do not guess). Only goals with target above 0 are listed. One goal keeps the single-goal text above. READ
- Tests: fixtures `arjun, bucket, ev, plan` from ./fixtures; `plan()` runs `checkInvariant`, which rejects sentences with `%`, `NaN`, `undefined`, `null` (survey section 3). READ

Files likely touched:
- packages/engine/src/types.ts
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- CLAUDE.md (test count only)

Done means:
- New tests in plan.test.ts written first and seen failing, then passing:
  - Arjun's plain month (₹45,000, Laptop only) on NOV_10: `goalTooBig` = needed 960000, left 760000, one goal Laptop, text as above; no `goalSuggestion`.
  - Two goals (Savings + Laptop, ₹45,000): one `goalTooBig`, needed 1460000, left 760000, both goals listed, one text naming both (option A).
  - Goals that fit (e.g. ₹70,000 salary with Savings and Laptop, test b setup): no `goalTooBig`.
  - Bills alone above the salary (left ₹0 or less): message says ₹0 is left, no minus sign.
  - No goals: no `goalTooBig`.
- No bucket, decision, safe to spend or status changes (message only). Existing tests unchanged and passing.
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, then `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, and `npm run typecheck`.

Out of scope: Move date (new date picked by the user, new amount a month), goal date already passed, goal reached, day before the goal's date, [Add from spending] amount, any app or Home screen change, next.ts, saved data.

Safety notes: engine logic change, so failing tests first (CLAUDE.md rule). No DB, no migrations, no secrets. Money stays whole paise Int.

Status: accepted
