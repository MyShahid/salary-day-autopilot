# Report 028: Short case: Set aside shows the full bill, not the part set aside

## Summary
- Bill rows on Home's Set aside list and the kept line now use the engine's `target` (full bill), so the ₹200 short case shows "₹350.90 is needed for bills" and "Airtel ₹350.90". READ (scratch run)
- Engine check card shows the kept line and Set aside rows for each balance. Mobile tsc clean. READ
- Only the ₹200 lines changed in the before/after run; okay, tight and Home are the same. Phone check by Shahid still to do.

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ
- Uncommitted before start: docs/PLAN.md (3 lines, 3 Dec decisions about task 028 and the next two tasks), docs/PROJECT_STATE.md (Next step names task 028), task file untracked. All are the planning for this task, so I went on. READ
- `git fetch origin` ran; origin/main top is 359d54c. READ
- Last commit on the two files: 40f50a7 (task 027). READ

## Files changed
- apps/mobile/src/data/homeFromEngine.ts: `isBill` (typed `Record<BillKind, true>`) and `rowAmount` (bill: `target`, other: `planned`); filter, row amount and keptTotal use `rowAmount`; top comment updated. READ
- apps/mobile/src/app/style-check.tsx: `SetAsideCheck` line under each Engine check row: `phraseText(keptLine)`: rows as "name amount". READ

## Commands run
- `git status`, `git fetch origin`, `git log origin/main --oneline -30`, `git log --oneline -10 -- <2 files>`: see Step 0.
- Scratch script (scratchpad `run028.mjs`, jiti 2.7.0 from root node_modules with `@/` and `@spendura/engine` aliases, run from apps/mobile with `node`). Not in the repo.
- `cd apps/mobile && npx tsc --noEmit`: no output, exit 0. READ
- `diff before.txt after.txt`: only lines 8 and 9 differ (the ₹200 kept line and row). READ

### Before and after (scratch run, run day 3 Dec 2026)
| Case | Before | After |
|---|---|---|
| ₹9,000 okay (28 Nov) | ₹6,350.90 is spread across bills, savings and emergency money. Airtel ₹350.90, Emergency money ₹1,000, Goal: Savings ₹5,000 | same |
| ₹6,800 tight (28 Nov) | ₹6,350.90 is spread across bills, savings and emergency money. Airtel ₹350.90, Emergency money ₹1,000, Goal: Savings ₹5,000 | same |
| ₹200 short (28 Nov), shortfall ₹150.90 | ₹200 is needed for bills. Airtel ₹200 | ₹350.90 is needed for bills. Airtel ₹350.90 |
| Home ₹12,312 tight (3 Dec) | ₹7,057.72 is spread across bills, savings and emergency money. AirFiber ₹706.82, Airtel ₹350.90, Emergency money ₹1,000, Goal: Savings ₹5,000 | same |

All READ from the scratch output.

### ₹200 case: buckets and "What I did for you" rows (READ, scratch run)
Buckets: bike-emi, claude, airfiber target 0 planned 0; airtel target 35090 planned 20000; buffer target 100000 planned 0; goal:savings target 500000 planned 0; spending 0.

Decision rows (sentence | amount):
1. Counted the ₹200 in your account on 28 Nov. | ₹200
2. Did not add your ₹30,000 salary from 30 Oct again: it is already in the balance you entered on 28 Nov. | ₹30,000
3. Treated Claude subscription (₹2,399, due 2 Nov) as already paid, because it was due before you entered your balance on 28 Nov. | ₹2,399
4. Treated Bike EMI (₹5,688, due 3 Nov) as already paid, because it was due before you entered your balance on 28 Nov. | ₹5,688
5. Treated AirFiber (₹706.82, due 16 Nov) as already paid, because it was due before you entered your balance on 28 Nov. | ₹706.82
6. Set aside ₹200 for Airtel, due 29 Nov. | ₹200
7. Could only set aside ₹200 of the ₹350.90 needed for Airtel because your bills add up to more than your money this month. | ₹150.90

No row mentions the goal or Emergency money. They have targets (₹5,000, ₹1,000) and get ₹0, but the engine writes no "cut" decision for them in this case. READ (output). Why the engine skips it: not checked (engine files out of scope).

## Done means
- Bill buckets show `target` on rows and in kept total, appear when target > 0, other kinds unchanged: PASS. `rowAmount` in homeFromEngine.ts; goal, buffer, hold, carry still use `planned`; spending still excluded. READ
- No new money maths besides the kept-line display total; top comment says rows use target for bills: PASS. Only change is which engine field is read. READ
- Engine check card shows kept line and Set aside rows for the 3 balances: PASS (code, tsc). On-screen: not yet checked (phone).
- Report lists before and after for 3 balances and Home; only ₹200 changes: PASS. Table above. READ
- Report lists "What I did for you" rows for ₹200: PASS. List above. READ
- Nothing under packages/engine changes: PASS. `git status` shows only the 2 app files plus planning docs. READ
- `npx tsc --noEmit` no errors: PASS. Exit 0. READ
- Phone check by Shahid, recorded in PROJECT_STATE Done log: NOT DONE YET (waits on Shahid).

## Found, not fixed
- In the short case the engine gives goal (₹5,000) and Emergency money (₹1,000) nothing and writes no decision row saying so. So Home does not tell the user they were paused. Ties to Shahid's 3 Dec Open item in PLAN.md ("paused" wording). Needs an engine decision (task with tests). READ (output), INFERRED (that a decision row is the right fix).
- The ₹200 short case "is needed for bills" line plus the banner "Short by ₹150.90" covers the 29 Nov decision without a per-row "Short by". INFERRED; Shahid to confirm on the phone.
- A bill that is partly paid this cycle (spent > 0) now shows `target`, not what is left to keep. Not tested here (no such case in the data). INFERRED risk; check when the Paid flow is built.
- `hold` and `carry` still count as "bills" for the "is needed for bills" wording (unchanged from 027). READ

## Could not verify
- How the Engine check card looks on the phone (wrapping of the new line). Needs Shahid's phone check.
- Behaviour on a real "short" Home (Home today is tight). READ that it is tight; on-device short not seen.
