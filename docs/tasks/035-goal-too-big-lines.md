# 035: Engine: "goal too big" says what fits each goal, one line per goal (step 3c)
Type: small change
Goal: Change the `goalTooBig` text and give each goal its own line: a single monthly goal says "Lower the goal or pause it this month.", and several goals get one line per goal (dated: "lower it or move its date", monthly: "lower it or pause it this month") in the user's goal order. Failing tests first.

Context facts:
- Decision, single monthly goal (Shahid, 7 Dec, option B, docs/PLAN.md section 6 "Point (2) decided"): a monthly goal that is too big says "Lower the goal or pause it this month." Example: Savings ₹5,000 a month, ₹3,000 left: "Your Savings goal needs ₹5,000 a month, but only ₹3,000 is left after bills and Emergency money. Lower the goal or pause it this month." READ
- Decision, several goals (Shahid, 7 Dec, option B, docs/PLAN.md section 6 "Mixed goals decided"): still one message, but one line per goal saying what fits that goal. Example: "Your goals need ₹14,600 a month, but only ₹7,600 is left after bills and Emergency money. Laptop ₹9,600: lower it or move its date. Savings ₹5,000: lower it or pause it this month." This replaces task 033's several-goals text (today one sentence with goals in brackets, "Lower a goal or move a date."). Each line later gets its own button (Move date by Laptop, Pause by Savings); buttons are NOT in this task. READ
- Order (docs/PLAN.md section 6 "Step 3 split into tasks", 3c, and task 034): lines follow the user's goal order, which `goalBuckets` already has after task 034 (plan.ts, sorted by `priority`, unset = today's default: dated goals by nearest deadline, then monthly goals). So no sort change is needed: use the order of `goals` as built today. READ
- Single dated goal text stays exactly as today: "Your Laptop goal needs ₹9,600 a month, but only ₹7,600 is left after bills and Emergency money. Lower the goal or move its date." READ (plan.test.ts "Goal too big" a and d).
- Today's code (packages/engine/src/plan.ts, block "Goals bigger than what is left", about lines 729-748, READ):
  ```ts
  let goalTooBig: Plan["goalTooBig"];
  const leftForGoals = Math.max(0, profile.salaryAmount - billsPerMonth - settings.emergencyBuffer);
  if (goalMoney > leftForGoals) {
    const listed = goalBuckets.filter((b) => b.target > 0);
    const goals = listed.map((b) => ({ goalId: b.id.slice("goal:".length), name: b.name, kind: b.goal!.kind, perMonth: b.target }));
    const leftWords = `only ${rs(leftForGoals)} is left after bills and Emergency money`;
    goalTooBig = {
      needed: goalMoney, left: leftForGoals, goals,
      text: goals.length === 1
        ? `Your ${goals[0].name} goal needs ${rs(goalMoney)} a month, but ${leftWords}. Lower the goal or move its date.`
        : `Your goals need ${rs(goalMoney)} a month (${goals.map((g) => `${g.name} ${rs(g.perMonth)}`).join(", ")}), but ${leftWords}. Lower a goal or move a date.`,
    };
  }
  ```
  `kind` is "monthly" or "target" (target = dated goal). `rs` formats paise as ₹ (whole rupees show no paise). Money is whole paise.
- Type (packages/engine/src/types.ts, `Plan.goalTooBig`, about lines 210-219, READ): `{ needed: number; left: number; goals: { goalId; name; kind: "monthly" | "target"; perMonth }[]; text: string }`.
- Decision (Shahid, 7 Dec, option B, docs/PLAN.md section 6 "Per-goal line decided"): add `text: string` to each entry of `goalTooBig.goals`, the goal's own line, e.g. Laptop "Laptop ₹9,600: lower it or move its date.", Savings "Savings ₹5,000: lower it or pause it this month." The app shows each line with its button later; the wording lives only in the engine. Every goal entry gets it, also when there is only one goal. Add a short doc comment on the field in types.ts.
- Exact text rules for this task:
  - 1 goal, kind "target": unchanged (see above).
  - 1 goal, kind "monthly": `Your ${name} goal needs ${rs(needed)} a month, but ${leftWords}. Lower the goal or pause it this month.`
  - Goal line (each `goals[i].text`, any number of goals): `${name} ${rs(perMonth)}: lower it or move its date.` (target) or `${name} ${rs(perMonth)}: lower it or pause it this month.` (monthly).
  - 2 or more goals: `Your goals need ${rs(needed)} a month, but ${leftWords}.` then, for each goal in order, a space and its goal line (the message is built from the same lines).
- Existing tests that change (packages/engine/src/__tests__/plan.test.ts, describe "Goal too big", READ):
  - b (Savings + Laptop, salary 4500000, no priority): new text "Your goals need ₹14,600 a month, but only ₹7,600 is left after bills and Emergency money. Laptop ₹9,600: lower it or move its date. Savings ₹5,000: lower it or pause it this month."
  - g (Savings 1, Laptop 2): new text "Your goals need ₹14,600 a month, but only ₹7,600 is left after bills and Emergency money. Savings ₹5,000: lower it or pause it this month. Laptop ₹9,600: lower it or move its date."
  - In a, b, g the `goals` entries also get the new `text` field (e.g. a: Laptop "Laptop ₹9,600: lower it or move its date."). `needed`, `left` and the other goal fields stay. Tests using `toMatchObject` or only `.goals.map(name)` (d, h, i, j) and c, e, f need no change.
- Test helpers in that describe block (READ): `savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }`, `laptop()` = Arjun's Laptop (₹9,600 a month on 10 Nov), `withGoals(goals, salaryAmount)`, `NOV_10`. Arjun's bills ₹35,400 a month, Emergency money ₹2,000, so left = salary - ₹37,400.
- New test to add (k): single monthly goal too big. `withGoals([savings], 4040000)` gives left ₹3,000 (₹40,400 - ₹37,400), needed ₹5,000. Expect `{ needed: 500000, left: 300000, goals: [{ goalId: "s1", name: "Savings", kind: "monthly", perMonth: 500000, text: "Savings ₹5,000: lower it or pause it this month." }], text: "Your Savings goal needs ₹5,000 a month, but only ₹3,000 is left after bills and Emergency money. Lower the goal or pause it this month." }` (the PLAN example). Numbers READ from test f: salary 4700000 leaves exactly ₹9,600, so 4040000 leaves ₹3,000.
- New test to add (l): three goals, mixed, in the user's order: Trip (monthly ₹1,000, `{ id: "t1", name: "Trip", monthlyAmount: 100000, savedAmount: 0 }`) priority 1, Laptop priority 2, Savings priority 3, salary 4500000. Text lists Trip, Laptop, Savings lines in that order, each with its own ending, and each `goals[i].text` equals that goal's line.
- Engine rule (CLAUDE.md): never change engine logic without a test that proves it. Write the test changes first, see them fail, then change plan.ts.
- No other place builds this text: `goalTooBig` is set only in plan.ts (grep, READ). types.ts doc comment may stay.

Files likely touched:
- packages/engine/src/plan.ts
- packages/engine/src/types.ts
- packages/engine/src/__tests__/plan.test.ts
- CLAUDE.md (test count 127 to 129, Commands line)

Done means:
- Tests a, b and g updated (new text and per-goal `text`), tests k and l added, all seen failing before the plan.ts change (write the counts in the report).
- Single dated goal text unchanged (tests a and d pass untouched).
- Single monthly goal: "Lower the goal or pause it this month." (test k).
- Several goals: no brackets, one line per goal in the user's order, ending by kind (tests b, g, l).
- Each `goalTooBig.goals` entry has its own `text` line, in the user's order (tests a, b, g, k, l).
- `needed`, `left`, goal ids, names, kinds, perMonth and all buckets unchanged for every existing test.
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, `npm run typecheck`.

Out of scope:
- Pause itself (step 3d), Move date and date passed (3e), goal reached (3f).
- Any field other than the per-goal `text`, buttons, screens, apps/mobile.
- Tight suggestion text, late hold, goal order logic.
- The two-warnings finding from task 034 (skipped goal with a bad priority).

Safety notes: engine change, failing tests first. No DB, no migrations, no Prisma. No secrets. Do not run the full suite.
Status: accepted
