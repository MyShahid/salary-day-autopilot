# 034: Engine: the user's goal order rules the list and who gives money first (step 3b)
Type: small change
Goal: Each goal can carry the user's order number; the engine lists and funds goals in that order and takes money from the bottom goal first (salary short, late hold, tight suggestion, expenses), with today's order as the default. Failing tests first.

Context facts:
- Decision (Shahid, 7 Dec, option A, docs/PLAN.md section 6 "Idea ... let the user pick the goal order", sub-bullet "Decided"): the user's goal order rules everything: how goals are listed (including the "goal too big" message) and which goal gives money first (the bottom goal gives first, the top goal is protected), in a tight month and for a late salary. Example: Arjun drags Laptop to the top, a tight month needs ₹3,000, it comes from Savings; Savings on top, it comes from Laptop. Default until the user changes it: today's order (dated goals first, nearest date first, then monthly goals), so Savings still gives first by default. This updates the 3 Dec "Savings gives first" rule to "the bottom goal gives first". Engine takes the order as input now; the drag screen comes after the saved data task (Claude view, not confirmed). READ
- Task order (docs/PLAN.md section 6 "Step 3 split into tasks", Shahid 7 Dec): 3b = this task. 3c (one line per goal in the "goal too big" message) comes next, so do NOT change the goalTooBig text shape here, only its goal order. READ
- Input shape (INFERRED, design picked by Claude, Shahid can change it): add `priority?: number | null` to `EngineGoal` (types.ts:62-70), same name and meaning as `EngineBill.priority` (lower = higher up, 1 is the top). It will become a Goal table column in the saved data task (not now, no Prisma change). Rules:
  - Goals with a valid priority (whole number 1 or more) come first, sorted by priority, lowest first.
  - Goals without one follow, in today's default order (dated goals by nearest deadline, then monthly goals in input order).
  - Same priority: keep today's default order between them (stable).
  - Bad priority (not a whole number, below 1): treated as unset, plus a warning, e.g. `The order for "Laptop" was not a whole number from 1 up, so it was ignored.` Done in validate.ts goal parsing (validate.ts:224-256, both the monthly and dated `goals.push` branches); add `priority: number | null` to `CleanGoal`.
- Today's code, plan.ts:421-442 (READ): `datedGoals` sorted by deadline, `monthlyGoals` in input order, `const goalBuckets: Work[] = [...datedGoals, ...monthlyGoals];`. Comment at :421-422 says monthly goal is cut first (Shahid, 3 Dec); update it to the new rule. Every later step reads `goalBuckets`, so sorting it once applies the order everywhere (READ by grep):
  - funding top down: `order = [...carry, ...billBuckets, buffer, ...goalBuckets, spending]` (plan.ts:447), short money funds the top goal first;
  - salary short cuts: `[...order].reverse()` (plan.ts:470);
  - late hold: `[...goalBuckets].reverse()` (plan.ts:526);
  - expenses draw: `...[...goalBuckets].reverse()` (plan.ts:656);
  - tight suggestion: `[...goalBuckets].reverse()` (plan.ts:762), comment at :753-754 says "Savings (monthly goals) first", update it;
  - goalTooBig list (plan.ts:727-750) uses goalBuckets order.
  - Also types.ts:195 doc comment on `goalSuggestion` says "(monthly goals first, then dated goals)"; update to "bottom goal first".
- next.ts reads `lateHold.fromGoals` in the order plan.ts gives it (next.ts:26-27). No next.ts change expected. READ
- Test setups that already exist (READ):
  - plan.test.ts "Tight month goal suggestion" (from :459): `savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }`, `laptop = () => arjun().goals[0]` (id "g1", ₹9,600 a month over 5 paydays on NOV_10), `withGoals(goals, salaryAmount, events)`. Test b: ₹70,000 salary, expense ₹17,200 on 2026-11-09, need ₹7,839: today ₹5,000 from Savings, ₹2,839 from Laptop.
  - plan.test.ts "Goal too big" (from :662): test b, Savings + Laptop at ₹45,000: today lists Laptop then Savings, text "Your goals need ₹14,600 a month (Laptop ₹9,600, Savings ₹5,000), but only ₹7,600 is left after bills and Emergency money. Lower a goal or move a date."
  - late.test.ts "Late salary hold with a monthly saving goal" (from :212): ₹50,000 salary on OCT_31, LATE = 2026-11-12, bills and Emergency money ₹37,960, Laptop ₹8,000 (6 paydays), Savings gets the last ₹4,040, hold ₹4,000 comes all from Savings. `withProfile` is in that file.
- Tests: fixtures `arjun, bucket, ev, plan` from ./fixtures; `plan()` runs `checkInvariant` (rejects sentences with `%`, `NaN`, `undefined`, `null`). READ

Files likely touched:
- packages/engine/src/types.ts
- packages/engine/src/validate.ts
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- packages/engine/src/__tests__/late.test.ts
- CLAUDE.md (test count only)

Done means:
- New tests written first and seen failing, then passing (work out exact amounts from the code, do not guess):
  - Default: no priority on any goal gives the same result as today (existing tests unchanged and passing; this covers it).
  - Goal too big, Savings priority 1 and Laptop priority 2 at ₹45,000: goals listed Savings then Laptop, text "(Savings ₹5,000, Laptop ₹9,600)".
  - Tight, test b setup with Savings priority 1, Laptop priority 2: the ₹7,839 comes from Laptop first (Laptop has ₹9,600, so all of it from Laptop), Savings not in `cuts`.
  - Tight, test b setup with Laptop priority 1, Savings priority 2: same result as today (Savings ₹5,000, then Laptop ₹2,839).
  - Late hold, late.test.ts setup with Savings priority 1, Laptop priority 2: on time Savings gets ₹5,000 in full and Laptop the rest; the ₹4,000 hold comes from Laptop, `lateHold.fromGoals` names Laptop.
  - Only one goal has a priority: it goes first, the others follow in default order.
  - Bad priority (e.g. 0, 1.5, "x"): ignored with a warning, default order.
- Bucket amounts with no priority set are unchanged everywhere.
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, `npx vitest run packages/engine/src/__tests__/balance.test.ts`, then `npm run typecheck`.

Out of scope: goalTooBig one line per goal and its wording (3c), Pause (3d), Move date (3e), goal reached (3f), Prisma column, apps/mobile (Goals drag, Home numbers 1, 2, 3), bill priority, next.ts changes.

Safety notes: engine logic change, so failing tests first (CLAUDE.md rule). No DB, no migrations, no secrets. Money stays whole paise Int.

Status: accepted
