# 028: Short case: Set aside shows the full bill, not the part set aside
Type: small change
Goal: When money is short, Home's Set aside rows and kept line show each bill's full amount (engine `target`), so Airtel shows ₹350.90 needed with "Short by ₹150.90", not ₹200.

Context facts:
- Why: audit 027 finding 1, marked NEW TASK. "apps/mobile/src/data/homeFromEngine.ts:66 and :72. In the short case a Set aside bill shows `planned` (Airtel ₹200), not the full bill amount." Fix suggested there: "show `target` for underfunded bill buckets and in the kept line, with the 'needed for bills' wording; check with a short Engine check row". READ (docs/audits/027.md)
- Decided rule (PLAN.md section 6, 29 Nov, line ~195): "Short case (Shahid: '350 h toh 350, 200 ka nikal k ky krenge'): Home shows the bill's full amount (Airtel ₹351) as needed, with 'Short by ₹151', not '₹200 set aside'. Decided." Airtel is now ₹350.90 (35090 paise, PLAN.md:252, shahidData.ts:14), so the shortfall shows ₹150.90. READ
- Engine `Bucket` (packages/engine/src/types.ts:94-105): `{ id, name, kind: BucketKind, target /** What this bucket needs this cycle. */, planned /** Real money allocated to it. */, spent, left, dueDates }`. `BucketKind = "carry" | BillKind | "buffer" | "goal" | "hold" | "spending"` (types.ts:92). `BillKind = "rent" | "emi" | "bill" | "card" | "yearly" | "living"` (types.ts:6). READ
- Current code, apps/mobile/src/data/homeFromEngine.ts (READ):
  - line 62: `const kept = plan.buckets.filter((b) => b.kind !== 'spending' && b.planned > 0);`
  - line 66: row `amount: b.planned,`
  - line 72: `const keptTotal = kept.reduce((sum, b) => sum + b.planned, 0);` (display total of engine numbers, allowed by task 027 safety note and audit 027)
  - line 73: `const onlyBills = kept.every((b) => b.kind !== 'goal' && b.kind !== 'buffer');` and line 101 picks " is needed for bills" when onlyBills, else " is spread across bills, savings and emergency money".
  - lines 87-96: short banner `['Short by ', { paise: plan.shortfall }, '. Bills come first, so safe to spend is ', { paise: plan.safeToSpendToday }, ' until salary.']` when status is short. Keep as is.
- Change to make (from the audit fix): for bill buckets (kind in BillKind) use `target` as the row amount and in keptTotal, and include them when `target > 0` (a bill with planned 0 but still needed must show). Goal, buffer, hold, carry: unchanged (planned, shown only when planned > 0). Spending: unchanged (excluded). In the okay and tight cases a fully funded bill has target = planned, so Home numbers should not change (INFERRED; verify with the Engine check rows).
- No per-row "Short by" text: that would need target minus planned, which is money maths in the app (PLAN 28 Nov: "The app never works out money itself"). The banner's `plan.shortfall` is the only "Short by" number. READ (rule), INFERRED (that this is enough for the 29 Nov decision; report it).
- Known answers, Engine check card (Style check, today "2026-11-28", report 027 line 90): ₹9,000 okay ₹1,324; ₹6,800 tight ₹224; ₹200 short, ₹0, shortfall ₹150.90. READ
- Engine check card today: apps/mobile/src/app/style-check.tsx:124-148, `EngineCheck` maps `engineCheckBalances` (900000, 680000, 20000, shahidData.ts:62), runs `safeBuildPlan(engineCheckInput(balance), engineCheckToday)` and shows one line: status, safe to spend, days left, shortfall. READ
- Check to add: under each Engine check row, one more line from `homeFromEngine(result.plan)`: the kept line text and the Set aside rows as "name amount". Expected for ₹200 (INFERRED, check the screen, do not work it out by hand): kept line "₹350.90 is needed for bills", row "Airtel ₹350.90". Expected for ₹9,000 and ₹6,800: same rows and kept line as before the change (record them in the report from a scratch run before and after).
- Text helpers already in the app: `phraseText(phrase)` (used in index.tsx:157 for the banner) and money formatting in apps/mobile/src/lib/money.ts (`formatMoney` used in style-check.tsx). READ
- Home today uses real balance ₹12,312 (shahidData.ts:52-56), status tight, not short, so Home itself will not show the change. READ
- Shahid runs the app with `cd apps/mobile && npx expo start -c`. READ (PROJECT_STATE)

Files likely touched:
- apps/mobile/src/data/homeFromEngine.ts
- apps/mobile/src/app/style-check.tsx

Done means:
- Bill buckets (BillKind) show `target` on Set aside rows and in the kept total, and appear when target > 0. Other kinds unchanged.
- No new money maths besides the existing kept-line display total. Comment at the top of homeFromEngine.ts updated to say rows use target for bills.
- Engine check card shows, for each of the 3 balances, the kept line and Set aside rows from homeFromEngine.
- Report lists before and after (scratch run, `npx tsx` or similar from apps/mobile is fine) for all 3 balances and for Home (₹12,312 on the run day): kept line and Set aside rows. Only the ₹200 row changes: Airtel ₹200 to ₹350.90, kept line ₹200 to ₹350.90.
- Report also lists the "What I did for you" rows (engine decision sentences and amounts) for the ₹200 balance, to show whether goal and Emergency money moves appear there (Shahid, 3 Dec).
- Nothing under packages/engine changes.
- Verify with: `cd apps/mobile && npx tsc --noEmit` (no errors). Then phone check by Shahid (`cd apps/mobile && npx expo start -c`, Style check, Engine check card): ₹200 row shows "₹350.90 is needed for bills" and Airtel ₹350.90. Record the result in PROJECT_STATE Done log.

Out of scope:
- Per-row "Short by ₹X" on bills (needs an engine field; put in "Found, not fixed" if wanted).
- Engine changes, Home layout or wording changes beyond the kept line amount, the 9 decision rows, today fixed at first render (audit 027 findings 2 and 3, ignored).
- Paid flow, Set aside sheets, saved data.

Safety notes: No DB, no migrations, no secrets, no installs. Engine files read only. Do not run the full test suite.
Status: accepted
