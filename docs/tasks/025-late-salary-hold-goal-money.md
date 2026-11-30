# 025: Engine: late-salary hold also takes this cycle's goal money
Type: implementation
Goal: When the salary is late, the hold for bills due before it takes from this cycle's goal money after spending money and Emergency money, says so in plain words, and the user can choose "Keep goal money". Failing tests first.

Context facts:
- Decided (Shahid, 30 Nov: "A sahi lag rha h"): when salary is late, the hold for bills due before it also takes from this cycle's goal money; the goal gets less and the app says so. Own engine task, failing test first. READ (docs/PLAN.md section 6, line 214)
- Decided (Shahid, 30 Nov: "approved"), points (1) to (4). READ (docs/PLAN.md line 215):
  - (1) One push when it happens. App task, not here.
  - (2) Home card with "Okay" and "Keep goal money" (then the bills show ₹4,000 short instead). The card is an app task; the "Keep goal money" engine input is THIS task.
  - (3) The choice is per late salary, not a Settings switch.
  - (4) If the user moved a goal above bills, the hold does not take from that goal. The engine has no goal-above-bills order yet (decided 29 Nov, PLAN line 221, engine task not done; goals are ordered by nearest deadline, plan.ts:421-422). So (4) is out of scope here; the goal-priority engine task must add it.
- PLAN example (line 214, READ): salary late 6 Nov to 12 Nov, ₹6,000 of bills due 10 Nov, ₹2,000 Emergency money pays part, user ₹4,000 short for 2 days while goal money sits set aside. Push text example (line 215): "₹4,000 from your Laptop goal is kept for Money sent home (10 Nov)". So the goal gives only what spending money and Emergency money cannot cover. INFERRED (Claude's reading of the ₹4,000 in both examples)
- Audit 024 finding 2: late.test.ts has no partial-hold test any more; this task must add one. READ (docs/audits/024.md)

Code today (READ, packages/engine/src):
- plan.ts:90-94 `LateSalaryHold { amount; salaryDate; bills: UpcomingBill[] }`.
- plan.ts:96-104 `buildPlan`: plans the cycle, then if `billsBeforeLateSalary` gives an amount > 0, re-plans with `planCycle(input, today, undefined, { amount, salaryDate, bills })`.
- plan.ts:421-430 goal buckets, sorted by nearest deadline, target `neededPerMonth`.
- plan.ts:419 `buffer = newBucket("buffer", "Emergency money", "buffer", settings.emergencyBuffer)`.
- plan.ts:436 order: carry, bills, buffer, goals, spending. plan.ts:440-445 allocation, spending gets the rest.
- plan.ts:506-517 hold block: `take = Math.min(spending.planned, hold.amount)`; if take > 0 a "hold" bucket "Kept for bills before late salary" with target hold.amount, planned take, spending.planned -= take, inserted before spending. Runs before expenses are drawn.
- plan.ts:522-529 hold sentences: full "Kept ₹X of this month's spending money for <names> (due <dates>), because your salary comes on <date>." and partial "Kept ₹X of this month's spending money towards the ₹T for ...".
- plan.ts:532 goal sentence `Put ${rs(b.planned)} towards your ${b.name} goal.`
- plan.ts:566-571 expense draw order: spending, buffer, goals reversed, living reversed.
- plan.ts:143-153 next cycle: goal savedAmount grows by this cycle's goal bucket `left`. So less goal planned means less carried to the goal. INFERRED that this is the wanted effect.
- next.ts:23-24 next plan pays early bills from `hold.left + spending.left`, then `buffer.left`; the rest is a "short" warning.
- invariant.ts:36 every bucket except spending must have planned <= target.
- types.ts:8-21 `EngineProfile` has `nextSalaryDate?`. validate.ts:58, 157-160, 264 clean it.
- Tests (READ): late.test.ts:17-29 "no spending money left (the Laptop goal took it), so nothing is held" (31 Oct 2026, Arjun, salary late to 12 Nov, hold bucket absent). late.test.ts:31-50 full hold from spending (balance 60,000). next.test.ts:80-94 "partly paid": Emergency ₹2,000 pays part of Money sent home, warning "You'll be ₹4,000 short for 2 days". next.test.ts:96-110 fully paid and fully short cases.
- Sample data: Arjun, salary 45,000, payDay 7, goal Laptop 60,000 saved 12,000 (sample-data.ts). Engine tests today: 7 files, 86 tests (audit 024).

Exact rules for /do (Claude's design, INFERRED, Shahid approves with the task):
- Choice input: new optional `EngineProfile.lateSalaryKeepGoals?: boolean` next to `nextSalaryDate` (types.ts), cleaned in validate.ts (boolean only, else false, no warning). Default false = take goal money. It sits on the profile because it belongs to this late salary, not Settings (point 3).
- Hold order: (a) spending money as today; (b) Emergency money is NOT moved, it still pays in next.ts; (c) goals give `need = hold.amount - spendingTake - buffer.planned`, if > 0 and lateSalaryKeepGoals is false. Take from goals in reverse goal order (latest deadline first, same as plan.ts:570), each `Math.min(goal.planned, rest)`, lowering goal.planned and adding to the hold bucket planned.
- The hold bucket's planned stays <= hold.amount. If only goals give money (spending 0), the hold bucket is still created.
- next.ts needs no change if the goal money sits in the hold bucket (it already reads hold.left). Check this in the tests.
- Sentences:
  - Hold, from spending only: unchanged.
  - Hold, with goal money: "Kept ₹X for <names> (due <dates>), because your salary comes on <date>: ₹S of this month's spending money and ₹G from your <goal names> goal." Drop the "₹S of this month's spending money and " part when S is 0. If X < target, start "Kept ₹X towards the ₹T for ...".
  - Each goal that gave money: "Put ₹P towards your <goal> goal. ₹G less than planned, kept for bills before your late salary on <date>."
  - Exact strings may be tuned if needed; list the final strings in the report.
- Expected numbers in the PLAN example (Arjun, 31 Oct, late to 12 Nov, no balance date): hold ₹4,000 from Laptop, Emergency ₹2,000 pays the rest, no "short" warning, Laptop planned ₹4,000 less than today. Take exact paise from the engine and say so in the report.

Failing tests first:
- late.test.ts:17-29 rewrite: same case now holds ₹4,000 from the Laptop goal; hold bucket planned 400000, Laptop planned 400000 lower than onTime, safe to spend still 0, both new sentences exact.
- late.test.ts new: partial hold (audit 024 finding 2): goal money smaller than the need, so the hold is partial and the next plan warns the exact smaller gap. Pick inputs with the engine and state them.
- late.test.ts new: `lateSalaryKeepGoals: true` gives today's result: no hold bucket, Laptop planned unchanged, and next plan warns "You'll be ₹4,000 short for 2 days".
- late.test.ts new: spending covers part and goal the rest (sentence with both parts).
- next.test.ts:80-94 "partly paid": now fully paid (from hold, then Emergency money), no "short" warning. Update its name and expectations; list old and new values.
- late.test.ts:31-50 (full from spending) and next.test.ts:96-110 must not change. If any other old value changes, stop and report it.
- Run each file before the code change and record the failures.

Order of work:
1. Write the failing tests, run late.test.ts and next.test.ts, record failures.
2. Change types.ts, validate.ts, plan.ts (hold block and sentences).
3. Run late, next, plan, balance, rules, dates, format one by one.
4. `npm run typecheck`.
5. Write docs/reports/025-late-salary-hold-goal-money.md: every changed old value (file:line, old, new, reason), final sentences.

Files likely touched:
- packages/engine/src/plan.ts, types.ts, validate.ts
- packages/engine/src/__tests__/late.test.ts, next.test.ts
- docs/reports/025-late-salary-hold-goal-money.md (new)

Done means:
- New and changed tests failed before the code change (recorded) and pass after.
- With Arjun's late case, ₹4,000 comes from Laptop, no short warning in the next plan.
- `lateSalaryKeepGoals: true` keeps goal money and shows the ₹4,000 short warning.
- A partial-hold test exists.
- All 7 engine test files pass; typecheck clean.
- Verify with: `npx vitest run packages/engine/src/__tests__/late.test.ts`, then next, plan, balance, rules, dates, format one by one, then `npm run typecheck`.

Out of scope:
- Point (4) goal above bills (needs the goal-priority engine task first; note it there).
- Push notification and Home card (app Salary late sheet task).
- Taking Emergency money into the hold bucket, any change to next.ts logic unless a test proves it is needed.
- apps/mobile, apps/api, DB, prisma. Running `npm test`.

Safety notes: Engine logic change, so failing tests first (CLAUDE.md). Whole paise Int only, no floats. No DB, no migration, no secrets. checkInvariant runs via fixtures `plan()`; hold planned must stay <= target.
Status: accepted
