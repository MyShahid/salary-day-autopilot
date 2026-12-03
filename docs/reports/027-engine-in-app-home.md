# Report 027: Engine in the app: Home reads @spendura/engine with today's date and paise

## Summary
apps/mobile now imports @spendura/engine (Metro extraNodeModules + watchFolders, tsconfig paths). Home gets every number from safeBuildPlan on today's India date with Shahid's ₹18,000 balance, shows paise, and has no preview buttons.
Style check has an "Engine check" card; its 3 rows match report 018 once the Savings deadline is 29 Oct 2027 instead of 30 Oct (see below). Both typechecks clean, Android bundle builds. Phone check by Shahid still to do.

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ
- Uncommitted before start: docs/PLAN.md, docs/PROJECT_STATE.md (027 planning lines), docs/tasks/027 (untracked), apps/mobile/src/uniwind-types.d.ts (git diff --stat shows no content change, only LF/CRLF warning). All from this task's planning or line endings, so not a stop. READ
- `git fetch origin` OK; origin/main top is 359d54c (merge of tasks 001-018). READ
- Task Status was "approved". READ

## Files changed
- apps/mobile/metro.config.js: `@spendura/engine` -> ../../packages/engine via `resolver.extraNodeModules`, engine folder added to `watchFolders`; Uniwind still outermost. READ
- apps/mobile/tsconfig.json: paths `@spendura/engine` -> `../../packages/engine/src/index.ts`. READ
- apps/mobile/src/data/shahidData.ts (new): Shahid's PlanInput in paise, bucket icons, Home input (₹18,000 on 2026-12-02), Engine check inputs. READ
- apps/mobile/src/data/homeFromEngine.ts (new): Plan -> HomeData, no money maths except the kept-line display total. READ
- apps/mobile/src/data/fakeHome.ts: types only (amounts now paise, `Decision.reason` optional); all fake numbers removed. READ
- apps/mobile/src/lib/money.ts: Phrase parts are `{ paise }`; `formatMoney`/`moneyLabel` (paise via engine `formatPaise`); `formatRupees`/`rupeesLabel` kept for the big number, now via engine `formatRupees`. READ
- apps/mobile/src/app/(tabs)/index.tsx: Home runs `safeBuildPlan(homeInput, toIndiaDate(new Date()))` in useMemo; error text screen if not ok; paise in rows and balance; preview buttons and `useState` removed (Style check link kept). READ
- apps/mobile/src/components/ListRow.tsx: amount is paise, shown with `formatMoney`. READ
- apps/mobile/src/app/style-check.tsx: new "Engine check (2026-11-28)" card at the top, 3 rows. READ
- CountUpRupees.tsx: not changed; it still uses `formatRupees`/`rupeesLabel` from lib/money, which keep the same whole-rupee output. READ

## Wiring choice
Metro `extraNodeModules` + `watchFolders`, plus tsconfig `paths`. No package.json change, no npm install, no lock file change. READ
Why not a `file:` dependency: it needs `npm install` and a lock change; the Expo monorepo guide only documents workspaces (web-fetch of docs.expo.dev/guides/monorepos, 2 Dec). The guide says to delete `extraNodeModules`/`watchFolders` for SDK 52+ *workspace* setups; this repo has no workspaces, so that advice does not cover it. INFERRED

## Commands run
- `cd apps/mobile && npx tsc --noEmit` -> no output, exit 0. READ
- `npm run typecheck` (root) -> `tsc --noEmit`, no errors, exit 0. READ
- `cd apps/mobile && CI=1 npx expo export --platform android --output-dir <scratchpad>/export` -> "android bundles (1): entry-...hbc (5.9MB)", Exported. The bundle contains the engine sentence text "Counted the" (grep count 1), so the engine is bundled by Metro. READ
- Scratch Vitest file in the session scratchpad (not in the repo), aliasing `@spendura/engine` and `@/`, running `safeBuildPlan` + `homeFromEngine` on the real inputs. Output below. Not the project suite; no repo test files touched. READ

## Home engine numbers, run on 2 Dec 2026 (today = 2026-12-02 from toIndiaDate)
READ (scratch run output):
- Cycle 2026-11-30 to 2026-12-30, daysLeft 28. Days line: "28 days until your salary · Wed 30 Dec".
- Status: **tight**. safeToSpendToday 18764 paise -> big number **₹187**. Shortfall 0.
- In your account: ₹18,000 (money.openingBalance).
- Paid this cycle: Claude subscription ₹2,399 (decision already_paid, due 2 Dec on balanceAsOf).
- Set aside: Bike EMI ₹5,688 (3 Dec), AirFiber ₹706.82 (16 Dec), Airtel ₹351 (29 Dec), Emergency money ₹1,000, Goal: Savings ₹5,000.
- Kept line: "₹12,745.82 is spread across bills, savings and emergency money" (display total of the 5 planned values above).
- Free line: "₹5,254.18 is free to use" (spending bucket `left`).
- Savings goalStatus: neededPerMonth 500000, monthsLeft 12 with deadline 2027-11-30. Task's INFERRED deadline confirmed by engine output.
- What I did for you: 9 engine sentences (count_income ₹18,000; skip_income ₹30,000 salary already in balance; already_paid Claude; reserve x6 incl. "Left ₹5,254.18 as spending money until payday on 30 Dec.").
- Salary line: "On salary day (Wed 30 Dec), bills get first priority, then savings, then spending."
- Airtel dueDay picked: 29 (29 Dec, inside the 30 Nov to 30 Dec cycle; same day as report 018).

## Engine check card (today and balanceAsOf 2026-11-28)
| Balance | Expected (task / report 018) | Engine now | Result |
|---|---|---|---|
| ₹9,000 | okay, ₹1,324, 2 days, spending 2,649 | okay, ₹1,324 (132450 paise), 2 days, shortfall 0, spending 264900 | match |
| ₹6,800 | ₹224, tight (task 024 INFERRED) | tight, ₹224 (22450), 2 days, shortfall 0 | match, tight confirmed |
| ₹200 | short ₹151, ₹0 | short, ₹0, 2 days, shortfall 15100 (₹151) | match |
All READ from the scratch run. Claude subscription, Bike EMI and AirFiber all show as already_paid on 28 Nov, so they change no number. READ

**Deviation: Savings deadline 2027-10-29, not the task's "2027-10-30".** With 2027-10-30 the engine now gives monthsLeft 13, neededPerMonth 461539 (₹4,615.39), and ₹9,000 -> okay ₹1,516, ₹6,800 -> okay ₹416 (no match). READ from scratch run. Reason: 30 Oct 2027 is a Saturday, so task 024's "payday the day before" makes it Fri 29 Oct, and a 30 Oct deadline now counts one more payday. INFERRED (calendar + task 024 commit title). The task's own rule is "deadline chosen so neededPerMonth = 500000 ... check the engine output"; 2027-10-29 gives monthsLeft 12, neededPerMonth 500000 and every 018 number. READ. Audit should confirm this choice.

## Done means
1. `@spendura/engine` imports work (typecheck and Metro): **PASS**. mobile tsc exit 0; expo export bundled the engine. READ. Dev server (`expo start`) not run by me.
2. Home fields all from the engine Plan: **PASS**. status = plan.status; big number = floorToRupees(safeToSpendToday); days + date from plan.cycle; Paid = already_paid decisions; Set aside = non-spending buckets with planned > 0, amount = planned, due from dueDates[0]; free line = spending bucket; short banner from plan.shortfall and safeToSpendToday; decisions = engine sentence + amount, icon by kind. READ (homeFromEngine.ts).
3. No hand-typed money numbers in apps/mobile/src/data; paise shown: **PASS**. fakeHome.ts has no numbers. shahidData.ts holds only engine *inputs* (salary, bill amounts, balances), which the task asks for. AirFiber shows ₹706.82 in Set aside and its decision. READ
4. Preview buttons removed, no status switch: **PASS**. grep for `previewStates|setStatus` in apps/mobile/src: no hits. READ
5. safeBuildPlan failure shows error text: **PASS** by code (early return renders "Could not work out your plan" + `result.error`). READ. Not triggered at runtime. INFERRED works.
6. Engine check card, 3 rows with status, safe to spend, days left, shortfall; compared: **PASS** (table above), with the deadline deviation.
7. Report lists Home numbers for ₹18,000 on the run day: **PASS** (section above).
8. Nothing under packages/engine changes: **PASS**. `git status --short packages/` empty. READ
9. `npx tsc --noEmit` in apps/mobile and root `npm run typecheck`: **PASS**, both exit 0. READ
10. Phone check by Shahid + PROJECT_STATE Done log: **NOT DONE**. Needs Shahid (`cd apps/mobile && npx expo start -c`).

## Found, not fixed
- Short case Set aside shows Airtel **₹200** (bucket planned), not the full ₹351 that PLAN 29 Nov asks for ("Short case shows the bill's full amount (Airtel ₹351) with Short by ₹151"). Done means says amount = planned, so I followed Done means. Showing `target` for underfunded bills would fix it; needs Shahid's call. READ (scratch run).
- Short case kept line reads "₹200 is needed for bills" (sum of planned). Same cause as above. READ
- Home now shows 9 "What I did for you" rows, including "Counted the ₹18,000..." and "Did not add your ₹30,000 salary...". The old design had 2 rows plus "See all". Which kinds Home should show (vs the See all screen) is not decided. READ
- Home status today is **tight** (₹187 a day for 28 days). That is the engine's call; noting it since Shahid has only seen Okay with real data. READ
- In your account uses `plan.money.openingBalance`; if the balance were from before the cycle it would show ₹0, not the typed balance. Fine for now (balance is this cycle). INFERRED
- Engine check deadline fact in the task ("2027-10-30") is stale after task 024 (see deviation). Report 018's mapping note may need the same correction. INFERRED
- File name `data/fakeHome.ts` now holds only types; a rename (e.g. homeTypes.ts) would read better. Not done (no extra refactors). READ
- `Array.prototype.at` on Hermes still unproven until the phone check. INFERRED

## Phone check, first try (2 Dec)
- Shahid: Android bundling failed, `Unable to resolve "@spendura/engine" from "src\lib\money.ts"`. READ (pasted)
- Claude then ran a fresh `npx expo start -c --port 8099` in apps/mobile (with and without CI=1) and fetched the Android bundle with the phone's params (`transform.engine=hermes`, `transform.routerRoot=src/app`, `lazy=true`): HTTP 200, "Android Bundled ... (2743 modules)", bundle contains `safeBuildPlan`. Server stopped after. READ
- So the config resolves the engine on a fresh server. The 8081 server was likely started before metro.config.js changed; Metro reads config only at start. INFERRED (could not check that process's start time). No code changed.

## Airtel paise fix (3 Dec, after Shahid's phone check)
- Shahid: Airtel should be ₹350.90, not ₹351. PLAN.md:361 says "Airtel recharge ₹350.90 every 28 days". READ. Task 027 facts said 35100 (from report 018, whole-rupee era); I copied it without checking PLAN. My miss.
- Changed shahidData.ts Airtel 35100 -> 35090. Re-ran the scratch engine run and mobile tsc (exit 0). READ
- Home on 3 Dec (today from toIndiaDate): tight, ₹194 a day, 27 days, Airtel ₹350.90 (29 Dec), kept ₹12,745.72, free ₹5,254.28. READ
- Engine check card: ₹9,000 okay ₹1,324 (132455 paise); ₹6,800 tight ₹224 (22455); ₹200 short, ₹0, shortfall ₹150.90. Big numbers unchanged vs report 018; shortfall is now ₹150.90, not ₹151. READ
- Note: the 2 Dec numbers in "Home engine numbers" above used Airtel ₹351 and are superseded. READ

## Balance update (3 Dec, Shahid)
- Bike EMI cut the night of 2 Dec; Shahid confirmed ₹18,000 was before it. homeInput now 1231200 paise as of 2026-12-03. Outside the task file's facts, on Shahid's direct answer. READ
- Engine on 3 Dec: tight, ₹194 a day, 27 days; Paid: Claude subscription ₹2,399, Bike EMI ₹5,688; Set aside: AirFiber ₹706.82 (16 Dec), Airtel ₹350.90 (29 Dec), Emergency money ₹1,000, Goal: Savings ₹5,000; kept ₹7,057.72; free ₹5,254.28. Mobile tsc exit 0. READ
- Safe to spend did not change (₹194), since the EMI money was already set aside. READ

## Could not verify
- Phone: no red screen, Home numbers, Style check card on a real device (Shahid's check).
- `npx expo start -c` dev server resolution (only `expo export` was run; same Metro config). INFERRED same result.
- Hermes runtime for engine `Intl.DateTimeFormat(... formatToParts)` and `.at()`: the export compiles to Hermes bytecode but does not run it.
