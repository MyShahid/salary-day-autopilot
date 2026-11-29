# 018 report: Engine check on Shahid's 28 Nov data

## Summary
With spending floor 0 the engine gives Home's exact numbers for 9,000 and 6,800, but calls 6,800 "okay", not "tight". With the default floor 3,000 it gives ₹1,500 a day and cuts Savings to fill the floor.
For 200 the engine matches short by ₹151 and ₹0 a day, but sets aside only ₹200 of Airtel's ₹351 and has no "skipped Savings and Emergency money" line.

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- Uncommitted before this run: docs/PLAN.md and docs/PROJECT_STATE.md (task 018 approval notes) and the untracked task file. All belong to this task. READ (git diff)
- `git fetch origin` ran. origin/main is at 3bf7e44. READ
- Engine files last changed in 16d08a7 (task 014). fakeHome.ts last changed in 693d764 (task 016). READ (git log)

## Files changed
- docs/reports/018-engine-check-shahid-data.md (new, this report)
- docs/tasks/018-engine-check-shahid-data.md (Status line only)
- Scratchpad only, not in repo: `C:\Users\KHANSH~1\AppData\Local\Temp\claude\27c6a36cfdcb3af5\f9e9cbb4-208d-46c1-8b6c-4cf6b53da2a9\scratchpad\engine-check.ts`

## Mapping choices (what the script fed the engine)
| Input | Choice | Why | Effect of a different choice |
|---|---|---|---|
| today | "2026-11-28" | Home date | none |
| profile | salary 30,000, payDay 30, currentBalance 9,000 / 6,800 / 200, balanceAsOf "2026-11-28" | task facts | Balance inside the cycle means salary is counted as already in it (`salaryInBalance = anchor !== null`, plan.ts:279), salary added 0. READ (output `salary:0`) |
| Bike EMI | 5,688, dueDay 3, monthly, kind "emi" | task facts | 3 Nov is before balanceAsOf, so "already paid", target 0 (plan.ts:242, 397). READ |
| AirFiber | 707, dueDay 16, monthly, no kind | task facts | `inferKind` gives "bill" (plan.ts:57). Already paid, target 0. READ. Real 706.82 would be rounded to 707 with a warning (validate.ts:87-90). INFERRED (not run) |
| Airtel | 351, dueDay 29, monthly, no kind | Engine has no 28-day frequency and no "date not known" (types.ts:29) | `inferKind` gives "bill". READ. Due day 10 (before 28 Nov) makes it "already paid", target 0, see variants. READ |
| Goal Savings | target 60,000, saved 0, deadline "2027-10-30" | 12 paydays (30 Oct 2026 to 30 Sep 2027), 60,000 / 12 = 5,000 (plan.ts:424-426) | Output `monthsLeft:12, neededPerMonth:5000`. READ. Variant target 5,000 by "2026-11-30" gives `monthsLeft:1, neededPerMonth:5000` and the same buckets. READ |
| Emergency money | `settings.emergencyBuffer: 1000` | 26 Nov decision | Default 2,000 (validate.ts:8) gives safe ₹824 for 9,000, floor 0. READ (variant) |
| Spending floor | default 3,000 (validate.ts:9) and 0 | task asks both | see tables |
| holidays | default | none given | 30 Oct 2026 and 30 Nov 2026 were not moved, cycle 2026-10-30 to 2026-11-30. READ (output) |

## Balance 9,000
| Item | Engine, floor 3,000 | Engine, floor 0 | Home | Floor 3,000 | Floor 0 |
|---|---|---|---|---|---|
| status | okay | okay | okay | same | same |
| safe to spend | 1,500 | 1,324 | 1,324 | differs | same |
| days left | 2 | 2 | 2 | same | same |
| cycle | 30 Oct to 30 Nov | 30 Oct to 30 Nov | 30 Oct to 30 Nov | same | same |
| Bike EMI (emi) target / planned | 0 / 0 | 0 / 0 | Paid 5,688 | differs (shape) | differs (shape) |
| AirFiber (bill) target / planned | 0 / 0 | 0 / 0 | Paid 707 | differs (shape) | differs (shape) |
| Airtel (bill) target / planned | 351 / 351 | 351 / 351 | 351 | same | same |
| Emergency buffer (buffer) | 1,000 / 1,000 | 1,000 / 1,000 | 1,000 | same | same |
| Savings (goal) | 5,000 / 4,649 | 5,000 / 5,000 | 5,000 | differs | same |
| Spending money (spending) | 3,000 / 3,000 | 0 / 2,649 | free 2,649 | differs | same |
| shortfall | 0 | 0 | none | same | same |

## Balance 6,800
| Item | Engine, floor 3,000 | Engine, floor 0 | Home | Floor 3,000 | Floor 0 |
|---|---|---|---|---|---|
| status | okay | okay | tight | differs | differs |
| safe to spend | 1,500 | 224 | 224 | differs | same |
| days left | 2 | 2 | 2 | same | same |
| cycle | 30 Oct to 30 Nov | 30 Oct to 30 Nov | 30 Oct to 30 Nov | same | same |
| Bike EMI (emi) | 0 / 0 | 0 / 0 | Paid 5,688 | differs (shape) | differs (shape) |
| AirFiber (bill) | 0 / 0 | 0 / 0 | Paid 707 | differs (shape) | differs (shape) |
| Airtel (bill) | 351 / 351 | 351 / 351 | 351 | same | same |
| Emergency buffer (buffer) | 1,000 / 1,000 | 1,000 / 1,000 | 1,000 | same | same |
| Savings (goal) | 5,000 / 2,449 | 5,000 / 5,000 | 5,000 | differs | same |
| Spending money (spending) | 3,000 / 3,000 | 0 / 449 | free 449 | differs | same |
| shortfall | 0 | 0 | none | same | same |

## Balance 200
| Item | Engine, floor 3,000 | Engine, floor 0 | Home | Floor 3,000 | Floor 0 |
|---|---|---|---|---|---|
| status | short | short | short | same | same |
| safe to spend | 0 | 0 | 0 | same | same |
| days left | 2 | 2 | 2 | same | same |
| cycle | 30 Oct to 30 Nov | 30 Oct to 30 Nov | 30 Oct to 30 Nov | same | same |
| Bike EMI (emi) | 0 / 0 | 0 / 0 | Paid 5,688 | differs (shape) | differs (shape) |
| AirFiber (bill) | 0 / 0 | 0 / 0 | Paid 707 | differs (shape) | differs (shape) |
| Airtel (bill) | 351 / 200 | 351 / 200 | 351 shown as set aside | differs | differs |
| Emergency buffer (buffer) | 1,000 / 0 | 1,000 / 0 | skipped | same | same |
| Savings (goal) | 5,000 / 0 | 5,000 / 0 | skipped | same | same |
| Spending money (spending) | 3,000 / 0 | 0 / 0 | free 0 | same | same |
| shortfall | 151 | 151 | 151 | same | same |

All engine numbers above READ (script output). Home numbers READ (apps/mobile/src/data/fakeHome.ts:81-134).

## Causes of each difference
1. Safe to spend 1,500 (9,000 and 6,800, floor 3,000). Goals get only money above the floor: `Math.min(b.target, Math.max(0, pool - settings.spendingFloor))` (plan.ts:443). Spending then gets the rest, 3,000 (plan.ts:441). 3,000 / 2 days = 1,500 (plan.ts:607-608). Home has no floor, so Savings gets the full 5,000 first. READ
2. Savings 4,649 / 2,449 (floor 3,000). Same cause, plan.ts:443. The engine also says the goal is not on track: "needs ₹5,000/month, you can spare ₹4,649" (plan.ts:664, 673). READ
3. Status okay, not tight, for 6,800. Engine "tight" only when the buffer is not full or spending is below the floor (plan.ts:633-634). Buffer is full in both runs. With floor 3,000, spending is 3,000 (not below). With floor 0, spending 449 is never below 0. Home picked "tight" by hand. READ (code), Home side READ (fakeHome.ts:95-96)
4. Airtel 200 of 351 (balance 200). The engine puts real money into buckets top down, `Math.min(b.target, pool)` (plan.ts:444), so Airtel gets the 200 there is. Home lists Airtel at 351 (the need) with "351 is needed for bills". Shortfall 151 is the same both ways (plan.ts:599-600). READ
5. Paid bills shape. The engine has no "paid" amount for bills inside the balance. They get target 0 (plan.ts:397-399) and one decision line each, "Treated Bike EMI (₹5,688, due 3 Nov) as already paid..." (plan.ts:348-353). Home shows a "Paid" list with amounts. Home can build its list from the `already_paid` decisions (amount and bucket id are there). INFERRED
6. No "skipped" line in the 200 case. `decide` drops any amount 0 (plan.ts:203), and shortfall lines are only for need kinds (plan.ts:447-451, NEED_KINDS plan.ts:34). Buffer and goal planned 0 give no sentence. Home has "Skipped Savings and Emergency money". READ
7. Airtel due day. The engine needs a day. With day 29 it is kept (target 351). With any day on or before 28 it counts as already paid (plan.ts:241-242, 397) and target is 0. Then 9,000 floor 0 gives safe ₹1,500 (not 1,324), and 200 floor 0 gives status tight, shortfall 0, buffer 200 (not short by 151). READ (variant output)
8. Names. Engine bucket names: "Emergency buffer" (plan.ts:419), goal name as given ("Savings"), "Spending money" (plan.ts:432). Home says "Emergency money" and "Goal: Savings". Wording only. READ

## Words, 9,000 case (floor 3,000 and floor 0 give the same lines except amounts)
| Engine | Home |
|---|---|
| headline: "You're okay this month" (plan.ts:640) | chip "okay" plus daysLine "2 days until your salary · Mon 30 Nov" |
| nextAction: "Next bill: Airtel, ₹351 on 29 Nov. The money is set aside." (plan.ts:656) | none |
| "Counted the ₹9,000 in your account on 28 Nov." | balance shown at the top |
| "Did not add your ₹30,000 salary from 30 Oct again: it is already in the balance you entered on 28 Nov." | none |
| "Treated Bike EMI (₹5,688, due 3 Nov) as already paid, because it was due before you entered your balance on 28 Nov." | Paid: Bike EMI 5,688 |
| "Treated AirFiber (₹707, due 16 Nov) as already paid, because ..." | Paid: AirFiber 707 |
| "Set aside ₹351 for Airtel, due 29 Nov." | "Kept for Airtel: No date yet, so it stays set aside" 351 |
| "Kept ₹1,000 as your emergency buffer." | Emergency money 1,000 in Set aside, no decision row |
| "Put ₹4,649 towards your Savings goal." (floor 0: ₹5,000) | "Put in Savings: After bills were covered" 5,000 |
| "Left ₹3,000 as spending money until payday on 30 Nov." (floor 0: ₹2,649) | "₹2,649 is free to use" |
| warnings: none | none |

All READ (script output and fakeHome.ts). Home salaryLine says "bills get first priority, then savings, then spending". Engine order is bills, then buffer, then goals, then spending (plan.ts:33, 435). Home leaves out the buffer step. READ

## Commands run
- `git status`, `git fetch origin`, `git log origin/main --oneline -30`, `git diff`, `git log --oneline -10 -- src/lib/engine apps/mobile/src/data/fakeHome.ts`: see Step 0.
- `npx tsx <scratchpad>/engine-check.ts` from repo root: EXIT=0, no errors. Trimmed output:
```
=== balance 9000, floor default 3000 ===
status=okay safe=1500 daysLeft=2 cycle=2026-10-30..2026-11-30 shortfall=0
  bucket Airtel | bill | target 351 | planned 351
  bucket Emergency buffer | buffer | target 1000 | planned 1000
  bucket Savings | goal | target 5000 | planned 4649
  bucket Spending money | spending | target 3000 | planned 3000
=== balance 9000, floor 0 ===
status=okay safe=1324 ... Savings planned 5000, Spending planned 2649
=== balance 6800, floor default 3000 ===
status=okay safe=1500 ... Savings planned 2449, Spending planned 3000
=== balance 6800, floor 0 ===
status=okay safe=224 ... Savings planned 5000, Spending planned 449
=== balance 200, floor default 3000 / floor 0 ===
status=short safe=0 shortfall=151 ... Airtel target 351 planned 200, buffer 0, Savings 0
headline: Short by ₹151
nextAction: Find ₹151 more before 29 Nov so Airtel can be paid in full.
warnings=["You're ₹151 short before payday on 30 Nov: Airtel isn't fully covered."]
=== variant: 9000, floor 0, Airtel due day 10 ===  status=okay safe=1500, Airtel target 0
=== variant: 200, floor 0, Airtel due day 10 ===   status=tight safe=0 shortfall=0, buffer planned 200
=== variant: 9000, floor 0, goal 5000 by 30 Nov 2026 === safe=1324, monthsLeft 1, neededPerMonth 5000
=== variant: 9000, default buffer 2000, floor 0 === safe=824
EXIT=0
```
- `git status --short`: see Done means.

## Done means
- One table per balance, both floors, all listed fields, Home next to each with same or differs: PASS (tables above). READ
- headline, nextAction, decisions, warnings for 9,000 next to Home wording: PASS (Words section). READ
- Every difference has a cause with line numbers or INFERRED: PASS (Causes 1-8). READ
- Each mapping choice stated with the effect of a different choice: PASS (Mapping table, Causes 7). READ
- Short list for Shahid: PASS (below).
- `npx tsx <scratchpad>/engine-check.ts` runs without errors: PASS (EXIT=0). READ
- `git status --short` shows only the new report and this task file: FAIL as worded. It also shows ` M docs/PLAN.md` and ` M docs/PROJECT_STATE.md`, which were uncommitted before this run (task 018 approval notes, not touched by this run). READ

## For Shahid
What Home would show if it used the engine today (with buffer 1,000 and Airtel on the 29th):
- Floor 3,000 (engine default): 9,000 and 6,800 both show ₹1,500 a day, status okay, Savings 4,649 and 2,449 with "not on track". 200 shows short by ₹151, ₹0 a day.
- Floor 0: 9,000 shows ₹1,324 a day, 6,800 shows ₹224 a day, both okay (never tight), 200 shows short by ₹151.

Needs your decision:
1. Spending floor: keep 3,000 (spending is protected before savings), set 0 (savings first, like Home), or something else. It changes safe to spend from 1,324 to 1,500 here.
2. When is it "tight"? The engine never says tight for 6,800. Today tight means buffer not full or spending below the floor.
3. Airtel every 28 days with no date: the engine needs a day. A day before today makes it "paid" and drops it. Needs a 28-day frequency or an "unknown date, always keep" rule (later task).
4. Goal "₹5,000 a month": the engine has no monthly field. It needs a target and a deadline. Pick: a monthly field, or ask for target and date.
5. Short case: show Airtel as ₹200 set aside of ₹351, or the need ₹351 as Home does now. Also, the engine has no "skipped Savings and Emergency money" sentence.
6. Names: "Emergency buffer" vs "Emergency money", engine order bills, buffer, goals, spending vs Home's "bills, then savings, then spending".

## Found, not fixed
- Engine status "tight" can never happen from low spending when the floor is 0 (plan.ts:634). READ
- No decision line when a buffer or goal gets ₹0 in a short case (plan.ts:203, 447-451). READ
- Shortfall sentence says "because your bills add up to more than your money this month" (plan.ts:450) even when it is a low balance 2 days before salary. Wording only. INFERRED
- headline says "this month" (plan.ts:639-640) for a pay cycle. Wording only. INFERRED
- With floor 0 the Spending bucket shows target 0 but planned 2,649 (plan.ts:432, 441). Harmless, may confuse a UI that shows target. INFERRED

## Could not verify
- AirFiber at 706.82: not run. Expected rounded to 707 with a warning (validate.ts:87-90). INFERRED
- Engine under Hermes on the phone: not run here, only Node via tsx.
