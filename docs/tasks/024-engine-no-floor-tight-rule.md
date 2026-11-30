# 024: Engine rules: no spending floor, tight rule, payday the day before, "Emergency money"
Type: implementation
Goal: Make the four engine rule changes Shahid decided on 29 Nov in one task. Each change gets a failing test first.

Context facts:
- One task, decided (Shahid, 30 Nov: "split mat kr ek mai hi kr ache se"): all four rules go in this task, done carefully. READ (docs/PLAN.md section 6, "No split, decided")
- Rule A, no spending floor (Shahid, 29 Nov: "3000 for daily spending is too much ... safe to spend gets calculate at the end after everything"). On salary day the order is bills, then Emergency money, then goals and savings in full. Spending money is whatever is left. Safe to spend = that leftover / days left. Today the floor is `DEFAULT_SPENDING_FLOOR` 3,000 (validate.ts:9) and goal funding uses it (plan.ts:443). READ (docs/PLAN.md section 6, "Spending floor, decided")
- Rule B, tight rule (Shahid, 29 Nov: "second wala tera tight rule acha lag rha"). Normal day = (salary minus bills, goal money and Emergency money) / days in the cycle. Tight when safe to spend today is below half of a normal day. Short when bills cannot be covered. This replaces plan.ts:633-634. READ (docs/PLAN.md section 6, "Tight rule, decided")
- Rule C, payday on a weekend (Shahid, 29 Nov: "payday aage aa skta mostly"). The salary usually comes earlier, on the working day before. The engine default changes from "after" (dates.ts:91-100) to "before". The payday check-in and the logged salary date correct it later. READ (docs/PLAN.md section 6, "Payday on a weekend, decided")
- Rule D, name (Shahid, 29 Nov: "emergency money rakh"): the user sees "Emergency money" everywhere, including engine sentences. READ (docs/PLAN.md section 6, "Name, decided")

Code today (READ, packages/engine/src):
- Rule A:
  - validate.ts:9 `export const DEFAULT_SPENDING_FLOOR = 300000;`
  - validate.ts:65 `settings: { emergencyBuffer; spendingFloor; holidays }`
  - validate.ts:256-257 reads `s.spendingFloor`, and validate.ts:272 returns it.
  - types.ts:69-74 `EngineSettings { emergencyBuffer?; spendingFloor? (comment "Spending money kept back before anything goes to goals."); holidays? }`
  - index.ts:7 exports `DEFAULT_EMERGENCY_BUFFER, DEFAULT_SPENDING_FLOOR`. Nothing imports the engine yet (CLAUDE.md Gotchas).
  - plan.ts:432 `newBucket("spending", "Spending money", "spending", settings.spendingFloor)`
  - plan.ts:440-445 allocation loop: spending gets `pool`. Goals get `Math.min(b.target, Math.max(0, pool - settings.spendingFloor))` (comment "Goals only get money beyond the spending floor."). Everything else gets `Math.min(b.target, pool)`.
  - invariant.ts:36 checks `planned <= target` for every bucket except spending, so a spending target of 0 is allowed.
- Rule B:
  - plan.ts:633-634 `status = shortfall > 0 ? "short" : buffer.left < buffer.target || spending.planned < settings.spendingFloor ? "tight" : "okay";`
  - plan.ts:207 `const cycle = payCycle(todayISO, profile.payDay, settings.holidays);` The cycle has start and end. dates.ts:67 `daysBetween(from, to)` counts whole days (30 Oct to 30 Nov = 31).
  - plan.ts:419-428: the buffer bucket target is `settings.emergencyBuffer`. Each goal bucket target is `neededPerMonth`.
  - CleanBill (validate.ts) has amount, frequency "monthly" | "yearly", kind and isVariable.
- Rule C:
  - dates.ts:91-100 `actualPayDate(year, month, payDay, holidays)`: it clamps the day to the month, then steps `addDays(date, 1)` up to 31 times until `isWorkingDay`.
  - dates.ts:84-88 `isWorkingDay`: not Saturday, not Sunday, not a holiday.
  - DEFAULT_HOLIDAYS (dates.ts:11-17): 15 Jan, 26 Jan, 15 Aug, 2 Oct, 25 Dec.
  - dates.ts:131-148 `payCycle`: loops k = 0, -1, -2 months and takes the first `actualPayDate` that is <= today. Its comment says "a pay date pushed past a month end can land in the next month".
  - Callers: plan.ts:249 (`paydaysUntil`) and dates.ts:140, 143. No other callers (grep).
- Rule D, user-visible "emergency buffer" text (grep):
  - plan.ts:62 `"your emergency buffer"`
  - plan.ts:263 `"... left in this month's emergency buffer."`
  - plan.ts:419 bucket name `"Emergency buffer"`
  - plan.ts:532 `"Kept ... as your emergency buffer."`
  - next.ts:39 `"emergency buffer"` (the sources list)
  - validate.ts:255 warning label `"The emergency buffer"`
  - Code names stay unchanged: kind "buffer", `emergencyBuffer`, `DEFAULT_EMERGENCY_BUFFER`. Only the words the user sees change.
  - Wording: start of sentence or name "Emergency money". Mid-sentence "your Emergency money", "this month's Emergency money", "spending money and Emergency money". INFERRED (PLAN writes it capitalised)

Exact rules for /do:
- A: the spending bucket target becomes 0. Goals get `Math.min(b.target, pool)` like any other bucket. Remove `DEFAULT_SPENDING_FLOOR` and `spendingFloor` from validate.ts, types.ts and index.ts. A caller that passes `settings.spendingFloor` is ignored, with no warning.
- B: Claude's reading of the decision. It gives the PLAN sketch of about ₹556 for Shahid's data. INFERRED
  - salary = `profile.salaryAmount` (the full salary, before unpaid leave).
  - bills = the sum of every clean bill: monthly bills at their full `amount` (paid or not, any kind), yearly bills at `Math.ceil(amount / 12)`.
  - goal money = the sum of goal bucket targets (`neededPerMonth`).
  - Emergency money = `settings.emergencyBuffer`.
  - days = `daysBetween(cycle.start, cycle.end)`.
  - normalDay = `Math.floor(Math.max(0, salary - bills - goals - emergency) / days)`.
  - status = "short" if shortfall > 0 (no change). Otherwise "tight" if safeToSpendToday is 0 or `safeToSpendToday * 2 < normalDay`. Otherwise "okay". A normalDay of 0 with money still to spend is "okay". Headlines stay as today (plan.ts:635-640). Decided (Shahid, 30 Nov: "approved"; docs/PLAN.md section 6, "Zero safe to spend, reopened").
  - The old `buffer.left < buffer.target` trigger is removed.
  - Check: 30,000 - (5,688 + 707 + 351) - 5,000 - 1,000 = 17,254, and 17,254 / 31 = ₹556 a day, half = ₹278.
- C: `actualPayDate` steps back with `addDays(date, -1)` (same bound of 31). Update its doc comment. A pay date moved back can now land in the month before. Example (INFERRED, check it): payDay 1 in a month whose 1st is a Sunday gives the 30th or 31st of the month before. So `payCycle` must also try k = +1 first: if next month's actual pay date is <= today, the cycle starts there. Update the payCycle comment.
- Weekdays (READ, node getUTCDay): 7 Nov 2026 is a Saturday, 7 Dec 2026 a Monday, 15 Jan 2027 a Friday (Pongal), 7 Oct 2026 a Wednesday, 30 Oct 2026 a Friday, 30 Nov 2026 a Monday.

Failing tests first (write them, run them, record the failures, then change the code):
- New file packages/engine/src/__tests__/rules.test.ts. It uses `plan()` from fixtures.ts so checkInvariant runs.
- A + B, Shahid's 28 Nov data (inputs READ from docs/reports/018-engine-check-shahid-data.md "Mapping choices", expected numbers READ from its floor 0 runs; amounts x100 for paise):
  - today "2026-11-28". Profile: salary 30,000, payDay 30, balanceAsOf "2026-11-28".
  - Bills: Bike EMI 5,688 (dueDay 3, monthly, kind "emi"), AirFiber 707 (dueDay 16, monthly), Airtel 351 (dueDay 29, monthly).
  - Goal: Savings, target 60,000, saved 0, deadline "2027-10-30". Settings: emergencyBuffer 1,000.
  - Balance 9,000: safe to spend ₹1,324 a day, Savings planned 5,000, status "okay".
  - Balance 6,800: safe to spend ₹224 a day, status "tight".
  - Balance 200: shortfall ₹151, status "short", safe to spend 0.
  - Take exact paise from the engine output after the change and say so in the report. Before the change, 9,000 and 6,800 give 1,500 a day (report 018 lines 109-121).
- B: one case where safe to spend is 0 and shortfall is 0 gives "tight" (bills covered, goals cut). One case where normalDay is 0 and safe to spend is above 0 gives "okay".
- plan.test.ts:98 expects "tight" with safe to spend 0; it stays "tight".
- C:
  - `actualPayDate(2026, 11, 7)` = "2026-11-06" (Saturday moves to Friday).
  - Holiday Monday 7 Dec 2026 = "2026-12-04".
  - Pongal Friday 15 Jan 2027 = "2027-01-14".
  - Working day 7 Dec 2026 stays "2026-12-07".
  - A payCycle case where the pay date moves back into the month before (find a real date with node and check it).
  - These replace the 4 expectations in dates.test.ts:20-38 (old: 09, 08, 18, 07). Write the new expectations there, run them, and see them fail.
- D: plan.test.ts:61-64 expects `"Kept ₹2,000 as your emergency buffer."` and the bucket "Emergency buffer". Change them to the new words first, run, see them fail.

Old tests that will change (INFERRED, check each one):
- Rule A: plan.test.ts:42 (safe 11111 = floor(300000 / 27)), plan.test.ts:89-98 (cuts list starts with `["spending", 300000]`), plan.test.ts:277-278, balance.test.ts:69 (65090).
- Rule C: Arjun's payDay 7 moves the 7 Nov 2026 pay date from 9 Nov to 6 Nov. Every Arjun test whose cycle touches November can change its dates, days left and amounts (plan, balance, next, late tests).
- Rule D: the name "Emergency buffer" in balance.test.ts:63, late.test.ts:63, next.test.ts:37, 52, 86, 102, plan.test.ts:27, 83, 140, 277, 278.
- For every changed expected value, the report lists file:line, old value, new value and which rule (A, B, C or D) changed it, one line each. If a value changes for any other reason, stop and report it.
- Sample data: packages/engine/src/__tests__/sample-data.ts (Arjun: salary 45,000, payDay 7, 7 bills, goal Laptop 60,000 saved 12,000). Engine tests today: 6 files, 79 tests, all passing. READ (audit 023)

Order of work:
1. Write the failing tests (rules.test.ts, dates.test.ts:20-38, plan.test.ts:61-64). Run each file and record the failures.
2. Make the code changes for Rules A, B, C and D.
3. Run rules, dates, plan, balance, next, late and format one by one. Update only the values these rules changed and list each one.
4. Run `npm run typecheck`.
5. Write docs/reports/024-engine-no-floor-tight-rule.md.

Files likely touched:
- packages/engine/src/plan.ts, validate.ts, types.ts, index.ts, dates.ts, next.ts
- packages/engine/src/__tests__/rules.test.ts (new), dates.test.ts, plan.test.ts, balance.test.ts, next.test.ts, late.test.ts
- docs/reports/024-engine-no-floor-tight-rule.md (new)

Done means:
- The new or changed tests failed before the code change (recorded in the report) and pass after it.
- `grep -rn "spendingFloor\|SPENDING_FLOOR" packages/` finds nothing.
- `grep -rni "emergency buffer" packages/engine/src` finds nothing.
- The status rule uses normalDay and no longer has `buffer.left < buffer.target`.
- actualPayDate moves back to the working day before, and payCycle handles a pay date in the month before.
- All 7 engine test files pass. Every changed old value is listed with its rule.
- `npm run typecheck` is clean.
- Verify with: `npx vitest run packages/engine/src/__tests__/rules.test.ts`, then dates, plan, balance, next, late and format one by one, then `npm run typecheck`.

Out of scope:
- The "this month" wording in the headline, the shortfall sentence wording (report 018 Found, not fixed).
- Payday rule as a user setting (before / after, learned), 28-day bills, the Yearly "Set aside so far" column, the goal money prompt.
- apps/mobile, apps/api, DB, prisma.
- Running `npm test` (full suite).

Safety notes: These are engine logic changes, so the failing tests come first (CLAUDE.md). Money stays whole paise Int with no floats (Math.floor and Math.ceil only). No DB, no migration, no secrets. Stop and report if an old test changes for a reason outside Rules A to D.
Status: accepted
