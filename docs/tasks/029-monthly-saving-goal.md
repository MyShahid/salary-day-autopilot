# 029: Engine: monthly saving goal ("save ₹X a month", no end date)
Type: implementation
Goal: A goal can be "₹X a month" with no target and no deadline; the engine sets aside ₹X for it every cycle, with failing tests first.

Context facts:
- Why: PLAN.md section 6, 3 Dec: "Decided (Shahid, 3 Dec: 'saved data wala bhi kr denge and goal as x a month wo engine work bhi'): two tasks are coming: (1) saved data ... (2) engine: goal as '₹X a month' (monthly saving goal, no end date), failing tests first." Order (PLAN.md:268, Shahid "theek h"): goal engine first (engine only, tests, no install), then saved data. READ
- Goal kinds (PLAN.md:194, Shahid 29 Nov): "two kinds. Monthly saving ('save ₹5,000 a month', no end date) and target goal ('₹X for an iPhone', with a deadline the user can set). Goals must be flexible because some months have more spending. One or two goals at the same time." READ
- Shahid's real goal: "goal save ₹5,000 a month" (PLAN.md:378). Today the app fakes it as a target goal: apps/mobile/src/data/shahidData.ts:43 `{ id: 'savings', name: 'Savings', targetAmount: 6000000, savedAmount: 0, deadline: savingsDeadline }`, with a deadline picked so the engine gives ₹5,000 (shahidData.ts:58-60 comment). READ. Switching the app to the new field is NOT this task (see Out of scope).
- Engine input type (packages/engine/src/types.ts:53-59): `export interface EngineGoal { id: string; name: string; targetAmount: number; savedAmount: number; deadline: Date | ISODate; }`. READ
- Goal status type (types.ts:127-136): `GoalStatus { goalId; name; remaining; monthsLeft; neededPerMonth; canSpare; onTrack; text }`. Nothing in apps/mobile uses goalStatus, EngineGoal or CleanGoal (grep, READ).
- Validation (packages/engine/src/validate.ts:32-38): `CleanGoal { id; name; targetAmount; savedAmount; deadline: ISODate }`. validate.ts:218-231: a goal is skipped with a warning when `targetAmount` is not valid money (`"${name}" was skipped.`) or has no valid deadline (`"${name}" has no valid deadline, so it was skipped.`). `money(value, label, warnings)` (validate.ts:78) returns null and warns for non-numbers and negatives, rounds non-integers with a warning. READ
- Planning (packages/engine/src/plan.ts:421-430): goal buckets are sorted by deadline (nearest first), then `remaining = max(0, targetAmount - savedAmount)`, `monthsLeft = paydaysUntil(g.deadline, false)`, `neededPerMonth = remaining === 0 ? 0 : Math.ceil(remaining / Math.max(1, monthsLeft))`, `newBucket(\`goal:${g.id}\`, g.name, "goal", neededPerMonth)`, `b.goal = { remaining, monthsLeft, neededPerMonth }`. READ
- Order (plan.ts:436): carry, bills, buffer (Emergency money), goals, spending. No spending floor (task 024). Cut order when short is the reverse (survey 000 line 176: "goals (latest deadline first)"). READ
- Decision sentence for a goal (plan.ts:564-566): `Put ${rs(b.planned)} towards your ${b.name} goal.` plus the late-salary hold text. READ
- Tight rule uses goal targets (plan.ts:675-680): `goalMoney = goalBuckets.reduce((t, b) => t + b.target, 0)` inside the normal day. READ
- goalStatus (plan.ts:710-723): `canSpare = b.left`, `onTrack = g.remaining === 0 || canSpare >= g.neededPerMonth`, text "on track" or `needs ${rs(neededPerMonth)}/month, you can spare ${rs(canSpare)}`. READ
- Next salary plan (plan.ts:153): `goals = clean.goals.map((g) => ({ ...g, savedAmount: g.savedAmount + (now.get(\`goal:${g.id}\`)?.left ?? 0) }))`. For a target goal this lowers next month's need; a monthly goal must still ask for ₹X next month. READ (code), INFERRED (the effect on a monthly goal today).
- Tests: engine tests live in packages/engine/src/__tests__/. Test helper `plan(input, today)` in fixtures.ts:30 also runs `checkInvariant`. Sample user Arjun (fixtures `arjun()`), Laptop goal tests at plan.test.ts:244-258, `NOV_10` date constant used there. Today: 91 engine tests in 7 files (plan.test.ts 25, next.test.ts 10). READ
- Rules: engine changes need a failing test first (CLAUDE.md). Money is whole paise Int. Every amount capped at ₹1 crore by zod later (PLAN.md:237), not in the engine.

Change to make (Claude's design, INFERRED; points 4 and 5 decided by Shahid 3 Dec, PLAN.md section 6 "Monthly saving goal"):
1. types.ts `EngineGoal`: add `monthlyAmount?: number` ("save this much every cycle, no end date"). Make `targetAmount` and `deadline` optional in the type (needed only when `monthlyAmount` is not set). `GoalStatus`: add `kind: "monthly" | "target"`.
2. validate.ts: `CleanGoal` gets `monthlyAmount: number | null` and `deadline: ISODate | null`. If `monthlyAmount` is present: it must pass `money()` and be > 0, else the goal is skipped with a warning; a monthly goal needs no target and no deadline (no warning when they are missing; if given they are ignored). If `monthlyAmount` is absent: today's rules unchanged (target and deadline required).
3. plan.ts: a monthly goal's bucket target is `monthlyAmount` every cycle, whatever `savedAmount` is. Its `b.goal` is `{ remaining: monthlyAmount, monthsLeft: 1, neededPerMonth: monthlyAmount }` so goalStatus, the tight rule and the cut logic work unchanged. goalStatus `kind` is "monthly" or "target".
4. Decided (Shahid, 3 Dec: "1 okay"), order of goals: dated goals first by nearest deadline, then monthly goals in input order. So when money is short a monthly goal is cut before a dated goal (cut order is the reverse). The later "user chooses goal order" work (PLAN.md:226) can change this. The tight-month suggestion (Shahid, 3 Dec, "Flexible goals in a tight month" in PLAN section 6) is a later task, not this one; it also gives from Savings first, so this order fits it.
5. Decided (Shahid, 3 Dec: "2 okay"), sentence: monthly goal decision sentence `Put ₹5,000 towards your Savings goal (₹5,000 a month).`; target goal sentence unchanged. Add a test for this sentence (with tests a to e). The late-salary hold text after it stays as today.

Tests to write first (they must fail before the change; paste the failing output in the report):
- plan.test.ts, new describe "Monthly saving goal", using Arjun's data with the Laptop goal replaced by `{ id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }` (no target, no deadline):
  a. no warning, bucket `goal:s1` target 500000; planned 500000 when money allows.
  b. savedAmount 9,00,000 paise does not change the target (still 500000).
  c. goalStatus: kind "monthly", neededPerMonth 500000, onTrack true when planned in full, the "needs ... you can spare ..." text when cut.
  d. with a monthly goal and a dated goal, the dated goal comes first and the monthly goal is cut first when salary is short.
  e. an invalid monthlyAmount (-1, NaN, 0) skips the goal with a warning.
- next.test.ts: the next salary plan still targets 500000 for the monthly goal (savedAmount carried over does not lower it).
- Old tests stay green unchanged (target goals behave as before).

Files likely touched:
- packages/engine/src/types.ts
- packages/engine/src/validate.ts
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/plan.test.ts
- packages/engine/src/__tests__/next.test.ts
- CLAUDE.md (test count line only: "91 tests, 7 files" to the new count)
- docs/reports/029-monthly-saving-goal.md

Done means:
- Tests a to e and the next-plan test were written first and failed (output in report), then pass.
- Target goals unchanged: all old engine tests pass with no edits to them.
- A monthly goal plans ₹X every cycle, needs no target or deadline, ignores savedAmount for its target.
- goalStatus has `kind`. Nothing under apps/ changes.
- Report lists the new test count and answers: did the tight rule's normal day change for any old test? (expected no).
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, then each other engine test file one by one (balance, dates, format, late, rules), then `npm run typecheck`, then `cd apps/mobile && npx tsc --noEmit` (mobile still compiles with the optional fields).

Out of scope:
- Switching shahidData.ts to `monthlyAmount` (do it in the saved data task or its own small task; Home numbers would need a re-check).
- Goal order chosen by the user, goals above bills, side income save %, "Add goal money automatically", Salary received goal prompt.
- Prisma schema / DB columns for monthly goals (with apps/api).
- "Paused" wording for cut goals in the short case (PLAN.md:266, Open).

Safety notes: No DB, no migrations, no installs, no secrets. Engine logic changes only with the failing tests above. Do not run the full suite (`npm test`); run the engine test files one by one.
Status: accepted
