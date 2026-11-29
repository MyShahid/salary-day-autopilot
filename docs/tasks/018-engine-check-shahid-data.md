# 018: Engine check: run today's engine on Shahid's 28 Nov data and compare with Home
Type: investigation
Goal: Run the current engine (`buildPlan`) on Shahid's real bills and salary for 28 Nov with the 3 Home balances (9,000 / 6,800 / 200), and write down where its numbers and words differ from the hand-worked Home numbers, and why.

Context facts:
- Why (Shahid, 28 Nov: "what is the engine doing ... is it calculating properly"): Home numbers are hand-worked fake data, not engine output. The engine is not in the app yet. Whether the engine gives the same numbers is unchecked. READ (docs/PLAN.md section 6, round 5 "Question")
- Order (Shahid, 29 Nov: "engine work after this"): 017 bottom sheet, then this engine check, then paise in the engine (tests first), then paise on screen, then "engine runs in the app", then Salary late and Unpaid leave sheets. READ (docs/PLAN.md section 6, "Task order decided"). PLAN calls those last two 018 and 019; with this task they get later numbers. INFERRED
- Claude's earlier engine read (28 Nov, plan.ts:260-330, 419-446, 607-608): the engine starts from the entered balance (plus salary if not yet in it), sets money aside top down (bills, then Emergency buffer, then goals, then spending), gives goals only what is above the spending floor, and safe to spend today = spending left / days left, rounded down. Home's fake maths skips the spending floor and how paid bills are handled, so numbers may differ. INFERRED in PLAN, to be checked READ in this task.
- Home's numbers, all in apps/mobile/src/data/fakeHome.ts (READ):
  - Today 28 Nov, cycle 30 Oct to 30 Nov (Mon), 2 days left.
  - Paid this cycle: Bike EMI ₹5,688 (3rd), AirFiber ₹707 (16th; real amount ₹706.82, whole rupees until paise).
  - Set aside: Airtel ₹351 (every 28 days, date not known, so kept this cycle), Goal: Savings ₹5,000, Emergency money ₹1,000. Total ₹6,351.
  - Okay: balance 9,000, free 2,649, safe to spend 1,324 (2,649 / 2 rounded down).
  - Tight: balance 6,800, free 449, safe to spend 224.
  - Short: balance 200, Airtel 351 kept, short by 151, Savings and Emergency money skipped, safe to spend 0.
- Shahid's data (docs/tasks/013-tab-bar-settings-real-data.md, Context facts, READ): salary ₹30,000 on the 30th. Bike EMI ₹5,688 on the 3rd (13 left, ends Dec 2027). AirFiber ₹707 on the 16th. Airtel ₹351 every 28 days, date not known. Goal ₹5,000 a month. Buffer "Emergency money" ₹1,000 (26 Nov decision "buffer ₹1,000", PLAN section 6).
- Engine entry: `buildPlan(input: PlanInput, today: Date | ISODate): Plan` in src/lib/engine/plan.ts:96. Engine files import only each other (dates, format, types, validate), no Prisma. READ (grep of imports)
- `PlanInput` (src/lib/engine/types.ts:76, READ): `{ profile, bills, incomes, goals, events, settings? }`.
  - profile: `salaryAmount`, `payDay`, `currentBalance`, `balanceAsOf?` (bills, salary and events on or before it are already inside the balance), `unpaidLeaveDays?`, `nextSalaryDate?`.
  - bill: `id, name, amount, dueDay, frequency: "monthly" | "yearly", dueMonth?, priority, isVariable, kind?, setAsideSoFar?`. There is no 28-day frequency and no "date not known" option. READ
  - goal: `id, name, targetAmount, savedAmount, deadline`. No "₹X a month" field; the engine works out `neededPerMonth` from remaining and months left (plan.ts:421-428). READ
  - settings: `emergencyBuffer?` (default 2,000), `spendingFloor?` (default 3,000), `holidays?` (src/lib/engine/validate.ts:8-9, 254-257). READ
- Goals get money only above the spending floor: `b.planned = Math.min(b.target, Math.max(0, pool - settings.spendingFloor))` (plan.ts:443). READ
- Safe to spend: `Math.max(0, Math.floor(spending.left / daysLeft))`, `daysLeft = Math.max(1, daysBetween(today, cycle.end))` (plan.ts:607-608). READ
- Bill kind is guessed from the name by `inferKind` (plan.ts:51) when kind is unset. Engine holidays: `DEFAULT_HOLIDAYS` in dates.ts; payday can move if the 30th is not a working day (`actualPayDate`, dates.ts:91). READ (CLAUDE.md Gotchas, grep)
- How to run: write a throwaway script in the session scratchpad folder (not in the repo) that imports `buildPlan` from the absolute path of src/lib/engine/plan.ts and prints the Plan as JSON. Run it with `npx tsx <script>` from the repo root (tsx 4.23.15 is in root devDependencies, package.json:32). READ (package.json)
- Mapping choices the script must make and the report must state, because the engine cannot say them exactly (INFERRED):
  - Airtel every 28 days, no date: try a monthly bill with a guessed due day after 28 Nov (for example 29), and say how the result changes if the due day is before 28 Nov.
  - Goal ₹5,000 a month: pick targetAmount, savedAmount and deadline so `neededPerMonth` is 5,000, and show the bucket's `goal` numbers.
  - Emergency money: run with `settings.emergencyBuffer: 1000`. Spending floor: run once with the default 3,000 and once with `spendingFloor: 0`, so the effect of the floor is visible.
  - Balance: `currentBalance` 9,000 / 6,800 / 200 with `balanceAsOf` 28 Nov 2026, salary not yet received. Bike EMI and AirFiber due dates are before balanceAsOf, so they count as paid inside the balance.
  - Bike EMI: `kind: "emi"`. AirFiber and Airtel: say which kind `inferKind` gives them.
- Rules: AI never calculates money; the engine does. This task only runs the engine and compares. Never change engine logic without a test (CLAUDE.md Code rules). READ

Files likely touched:
- docs/reports/018-engine-check-shahid-data.md (new)
- A script in the session scratchpad only (not committed)

Done means:
- Report has one table per balance (9,000 / 6,800 / 200), default floor and floor 0: engine status, safe to spend, days left, cycle start and end, every bucket (name, kind, target, planned), shortfall, and Home's number next to each engine number with "same" or "differs".
- Report lists the engine's `headline`, `nextAction`, `decisions` sentences and `warnings` for the 9,000 case, next to Home's wording.
- Every difference has a cause, with plan.ts or validate.ts line numbers (READ), or is tagged INFERRED.
- Report states each mapping choice (Airtel due day, goal inputs, buffer, floor) and how a different choice changes the result.
- Report ends with a short list for Shahid: what Home should show if it used the engine today, and which differences need his decision (for example spending floor, Airtel with no date, ₹5,000 a month goal).
- Verify with: `npx tsx <scratchpad>/engine-check.ts` runs without errors (output pasted, trimmed). `git status --short` shows only the new report and this task file.

Out of scope:
- Any change to engine code, engine tests, fakeHome.ts, Home or any app file.
- Paise (next task).
- Adding a 28-day frequency or a monthly goal field (later tasks, if Shahid decides).
- Running the full test suite.

Safety notes: Investigation only. No engine edits, no DB, no migration, no seed, no secrets. The script lives in the scratchpad and is not committed.
Status: accepted
