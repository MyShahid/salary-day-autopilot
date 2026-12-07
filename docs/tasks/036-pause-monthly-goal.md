# 036: Engine: Pause a monthly goal this cycle, money to spending money (step 3d, part 1)
Type: implementation
Goal: Add a profile input `goalPauses` so the user can pause a monthly saving goal for one pay cycle: that goal gets nothing this cycle, its money stays in spending money, it drops out of "goal too big" and the normal day, and it starts again next cycle on its own. Failing tests first.

Context facts:
- Decision (Shahid, 7 Dec, docs/PLAN.md section 6 "Point (2) decided"): a monthly goal that is too big says "Lower the goal or pause it this month." Pause = put nothing into that goal for this pay cycle only. New engine work, tests first. READ
- Decision (docs/PLAN.md section 6 "Where paused money goes" and "Default decided"): the user picks where paused money goes: (A) spending money, (B) goals that are short then spending money, or Custom (a split the user types that must add up exactly). The Pause screen starts on Spending money. READ
- Split of step 3d (this task file): part 1 (this task) = pause with money to spending money only. Part 2 (next task) = to short goals and the Custom split. READ (PLAN section 6 "Step 3 split into tasks", 3d, is one step; split here to fit one session).
- "The goal starts again next month on its own": Claude's reading, not separately confirmed by Shahid (PLAN section 6 "Where paused money goes"). This task builds it that way because each pause is tied to one cycle start. READ
- Approach decided (Shahid, 7 Dec, option B, docs/PLAN.md section 6 "Pause input decided"): a NEW input `goalPauses`, not the task 031 `goalCuts` Yes with the full amount. A paused goal drops out of "goal too big" and the normal day. Starting again next cycle is confirmed by the same answer. READ
- Today's goalCuts input, to copy the pattern (READ):
  - types.ts EngineProfile: `goalCuts?: { goalId: string; amount: number; cycleStart: Date | ISODate }[] | null;` with a doc comment.
  - validate.ts about lines 286-304: `list(p.goalCuts, "Your choices to put less into goals", warnings)`; each entry checked against a real goal (else warning "Choice N to put less into a goal was skipped because that goal wasn't found."), amount checked, `cycleStart` through `date()` (bad date: warning, skipped); same goal and cycle added together. Result on `CleanInput["profile"].goalCuts` (validate.ts:67) and returned in `profile` (validate.ts:318).
  - plan.ts about lines 553-567: only entries with `c.cycleStart === cycle.start` count.
- Goal buckets (plan.ts about lines 420-445, READ): monthly goals are built in `monthlyGoals` with `newBucket(\`goal:${g.id}\`, g.name, "goal", g.monthlyAmount, userOrder(g))` and `b.goal = { kind: "monthly", remaining: g.monthlyAmount, monthsLeft: 1, neededPerMonth: g.monthlyAmount }`. Dated goals are built in `datedGoals`.
- Numbers that read goal targets (plan.ts, READ): `goalMoney = goalBuckets.reduce((t, b) => t + b.target, 0)` (about line 726) feeds `normalDay` and `goalTooBig`; `goalTooBig` lists only `goalBuckets.filter((b) => b.target > 0)`. So a paused goal with target 0 drops out of both by itself.
- Tight suggestion (plan.ts about line 770) takes from `b.left` of each goal, bottom goal first, so a paused goal with 0 left is skipped by itself. Late hold also takes only planned goal money. INFERRED
- Decisions (plan.ts:202): `decide()` drops amounts of 0. `checkInvariant` (invariant.ts:14, 59) needs positive whole amounts and sentences without "%", "NaN", "undefined", "null". A paused goal with planned 0 gets no "Put ₹X towards" decision, so it needs its own decision. READ
- goalStatus (plan.ts about line 818): `onTrack = g.remaining === 0 || canSpare >= g.neededPerMonth`, text "on track" or "needs ₹X/month, you can spare ₹Y". A paused goal must not say "needs ₹5,000/month, you can spare ₹0". READ
- Test setup to reuse (plan.test.ts "Goal too big", READ): Arjun on 10 Nov (`NOV_10`), cycle starts 6 Nov ("2026-11-06"), next payday 7 Dec (6 Dec is a Sunday); bills a month ₹35,400, Emergency money ₹2,000; `savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }`; `withGoals([savings], 4040000)` leaves ₹3,000, and test k shows the goalTooBig message for Savings. next.test.ts has `withProfile(...)` and `next(input, "2026-11-10")` for next-cycle checks.
- Money is whole paise (Int). Amounts in sentences via `rs()` (formatPaise). READ (CLAUDE.md)

Exact rules to build:
1. New optional input on EngineProfile: `goalPauses?: { goalId: string; cycleStart: Date | ISODate }[] | null;` with a doc comment ("pause this monthly goal for the pay cycle that starts on cycleStart; its money stays in spending money").
2. validate.ts: clean it like goalCuts, after goals. Skip with a warning when: not an object or goal not found ("Pause N was skipped because that goal wasn't found."), the goal is not a monthly goal ("Pause for [name] was skipped because only a monthly saving goal can be paused."), bad cycleStart ("Pause for [name] was skipped because its month isn't a valid date."). Same goal and cycle twice: keep one, no warning.
3. plan.ts: a monthly goal paused for `cycle.start` gets target 0 and planned 0 this cycle. Pauses for other cycle starts are ignored.
4. Decision for a paused goal: kind "cut", amount = the goal's monthly amount, from the goal bucket id, to "spending", sentence exactly: "Paused your Savings goal this month, so its ₹5,000 stays in spending money. It starts again on 6 Dec." (name, monthly amount, next payday = `cycle.end`, formatted like other sentences).
5. goalStatus for a paused goal: `onTrack: true`, `text: "paused this month"`. Other fields as today.
6. A goalCuts Yes for a paused goal in the same cycle moves nothing (planned is already 0); today's warning for "only ₹0 was set aside" is fine, no new rule.

Files likely touched:
- packages/engine/src/types.ts
- packages/engine/src/validate.ts
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- packages/engine/src/__tests__/next.test.ts
- CLAUDE.md (test count only)

Done means:
- New tests written first and seen failing (report the count). In plan.test.ts, new describe "Pause a monthly goal":
  - a. Savings ₹5,000 too big (salary 4040000), paused for "2026-11-06": Savings planned 0, spending money gets that money, `goalTooBig` undefined, the pause decision with the exact sentence from rule 4, goalStatus text "paused this month".
  - b. Same pause with cycleStart "2026-10-06" (another cycle): plan equals the plan with no pause (Savings funded as today, goalTooBig as test k).
  - c. Pause on a dated goal (Laptop) and on an unknown goal id: skipped, each with its exact warning; plan unchanged.
  - d. Two goals (Laptop + Savings), Savings paused: Laptop is funded as without Savings, only Laptop can appear in goalTooBig or goalSuggestion.
- In next.test.ts: a pause for "2026-11-06" does not carry into the next cycle: next plan funds Savings and has no "Paused" sentence.
- All tests pass through `fixtures.plan()` so `checkInvariant` runs.
- No other test changes.
- CLAUDE.md test count updated to the new total (count `it(` blocks, do not run the full suite).
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npm run typecheck`.

Out of scope:
- Paused money to short goals, and the Custom split (task 037, part 2).
- Pausing a dated goal, Move date, goal date passed (3e), goal reached (3f).
- Any change to the goalTooBig wording or the tight suggestion wording.
- Saved data, API, zod schemas in packages/shared, any screen in apps/mobile.

Safety notes:
- Engine logic change: only with the failing tests above first (CLAUDE.md rule).
- No DB, no Prisma, no migrations, no seeds, no .env.
- Do not run the full suite; single test files only.

Status: accepted
