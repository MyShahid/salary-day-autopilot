# 027: Engine in the app: Home reads @spendura/engine with today's date and paise
Type: implementation
Goal: apps/mobile imports @spendura/engine, Home gets every number, date and status from the engine (today's India date, Shahid's real balance, paise on screen), and a Style check "Engine check" card shows the engine's numbers for the old 28 Nov data as a known-answer check.

Context facts:
- Why now: PROJECT_STATE "Next step" 1: after task 026, "paise on screen and the engine in the app". PLAN section 6, 28 Nov: "Engine must come into the app at the same time, not only fake text"; "The app never works out money itself". READ
- One task, not split (Shahid, 2 Dec: "na part 2 bhi isme hi include kr"). PLAN section 6, 2 Dec lines. READ
- Home inputs, decided (Shahid, 2 Dec, PLAN section 6 "Home engine input"): (1) real balance as of 2 Dec: ₹18,000 (1800000 paise), after the Claude subscription went out; (2) Claude subscription ₹2,399 (due 2 Dec) already paid this cycle; Bike EMI (3rd), AirFiber (16th), Airtel not paid; (3) the Okay / Tight / Short preview buttons are removed; Home shows only the real balance (Shahid, 2 Dec: "i have already previewed it so it doesnt need it anymore"). READ
- Engine package: packages/engine/package.json `{"name":"@spendura/engine","main":"src/index.ts","types":"src/index.ts"}`, private, no dependencies. Entry src/index.ts exports everything from dates, format, types, plus buildPlan, safeBuildPlan, EngineInputError, buildNextSalaryPlan, safeBuildNextSalaryPlan, checkInvariant, DEFAULT_EMERGENCY_BUFFER. READ
- Engine imports are all relative, no outside packages, no I/O, never reads the clock (today is passed in). Only Intl use: `Intl.DateTimeFormat("en-GB", {timeZone})` in dates.ts:115 (`toIndiaDate`), passed on Hermes (task 010). No `enum` or `namespace`. Uses `Array.prototype.at` (plan.ts), not checked on Hermes (INFERRED fine; the phone check proves it). READ
- `toIndiaDate(new Date())` gives today's India date as "YYYY-MM-DD" (dates.ts:108). `formatDate(date, relativeTo)` gives "30 Dec" (format.ts:40). READ
- Money is whole paise (₹1 = 100). `formatPaise(paise)`: "₹706.82", "₹640" (no .00), Indian grouping (format.ts:19). `floorToRupees(paise)`: whole rupees rounded down, 0 for negative; for the big Safe to spend number only (format.ts:33; PLAN 26 Nov: big number whole rupees rounded down, rows and entries exact paise). READ
- Engine input types (types.ts): `PlanInput { profile, bills, incomes, goals, events, settings? }`. `EngineProfile { salaryAmount, payDay, currentBalance, balanceAsOf?, unpaidLeaveDays?, nextSalaryDate?, lateSalaryKeepGoals? }`; bills, salary and events on or before balanceAsOf count as already inside the balance. `EngineBill { id, name, amount, dueDay, frequency: "monthly"|"yearly", dueMonth?, priority, isVariable, kind?, setAsideSoFar? }`. `EngineGoal { id, name, targetAmount, savedAmount, deadline }`. `EngineSettings { emergencyBuffer?, holidays? }`. READ
- Engine output `Plan` (types.ts:145-178): `today`; `cycle { start, end, daysLeft }`; `money { openingBalance, balanceAsOf, salaryInBalance, salary, salaryExpected, salaryReceived, income, available }`; `status: "okay"|"tight"|"short"`; `headline`; `nextAction`; `safeToSpendToday`; `buckets: Bucket[]` (`{ id, name, kind, target, planned, spent, left, dueDates }`, kind = carry | rent | emi | bill | card | yearly | living | buffer | goal | hold | spending); `upcomingBills: { billId, name, amount, dueDate, reserved, overdue }[]`; `goalStatus` (has `neededPerMonth`); `decisions: { kind, amount, from, to, sentence }[]` (kind = count_income | skip_income | already_paid | reserve | cut | cover_expense | shortfall); `shortfall`; `warnings`. Use `safeBuildPlan` (never throws: `{ok, plan}` or `{ok, error}`). READ
- Shahid's data in paise (PLAN 26 Nov, 2 Dec; report 018 mapping):
  - profile salaryAmount 3000000 (₹30,000), payDay 30.
  - Bills: Claude subscription 239900, dueDay 2, monthly, kind "bill"; Bike EMI 568800, dueDay 3, kind "emi"; AirFiber 70682 (₹706.82), dueDay 16, kind "bill"; Airtel 35100, kind "bill", dueDay 29 (engine has no 28-day frequency yet; report 018 used a day that keeps it this cycle; for the Dec cycle pick a dueDay after 2 Dec and say which). priority 1..4 in that order, isVariable false.
  - Goal Savings: ₹5,000 a month (PLAN 26 Nov). Engine needs target + deadline: targetAmount 6000000, savedAmount 0, deadline chosen so `goalStatus[0].neededPerMonth` = 500000 in the 30 Nov cycle (report 018 used "2027-10-30" for the 30 Oct cycle, 12 paydays; for 30 Nov INFERRED "2027-11-30"). Check the engine output, do not work it out by hand.
  - settings.emergencyBuffer 100000 (₹1,000). incomes [], events [].
- Home with the real balance: today = `toIndiaDate(new Date())`, balanceAsOf "2026-12-02", currentBalance 1800000. Claude subscription (2 Dec) is on balanceAsOf, so the engine treats it as paid. 30 Nov 2026 is a Monday, 30 Dec 2026 a Wednesday, so payday does not move (INFERRED from the calendar).
- Engine check card (Style check): fixed today "2026-11-28", balanceAsOf "2026-11-28", balances 900000 / 680000 / 20000, Savings deadline "2027-10-30", Airtel dueDay 29, other inputs as above. Expected (report 018, floor 0 columns; floor removed in task 024; READ from report, not re-run): ₹9,000: ₹1,324 a day, 2 days, okay, spending 2,649; ₹6,800: ₹224 (018 said okay; task 024 tight rule should now say tight, INFERRED); ₹200: short ₹151, ₹0. Claude subscription and AirFiber are before balanceAsOf, so no number changes (INFERRED).
- Home today: apps/mobile/src/app/(tabs)/index.tsx (509 lines) does `const [status, setStatus] = useState<Status>('okay'); const data = fakeHome[status];` and renders `HomeData` from apps/mobile/src/data/fakeHome.ts: `status, daysLine, balance, shortBanner?, safeToSpend, paid[{icon,title,amount}], keptLine: Phrase, setAsides[{icon,title,amount,due?}], freeLine: Phrase, decisions[{icon,title,reason,amount?}], salaryLine`. Preview buttons at the bottom (`previewStates`, index.tsx:25-28) call `setStatus`. READ
- Home wording to keep (PLAN section 6, 28 Nov rounds 6-7, accepted): days line "2 days until your salary · Mon 30 Nov"; keptLine "₹X is spread across bills, savings and emergency money"; freeLine "₹X is free to use"; short banner "Short by ₹X. Bills come first, so safe to spend is ₹0 until salary."; salary line "On salary day (Mon 30 Nov), bills get first priority, then savings, then spending."; Short case shows the bill's full amount (Airtel ₹351) with "Short by ₹151" (PLAN 29 Nov). READ
- Icons: preset bill types get an icon automatically (PLAN 28 Nov round 6). fakeHome uses: Claude 'sparkles-outline', Bike EMI 'cash-outline', AirFiber 'wifi-outline', Airtel 'phone-portrait-outline', goal 'flag-outline', Emergency money 'shield-checkmark-outline'; decisions 'lock-closed-outline', 'trending-up-outline', 'play-skip-forward-outline'. READ
- Money display today: apps/mobile/src/lib/money.ts formats whole rupees (`formatRupees`, `rupeesLabel`, `Phrase = (string | { rupees: number })[]`). Used by index.tsx, components/CountUpRupees.tsx, components/ListRow.tsx, data/fakeHome.ts. Rows and entries must now show paise via the engine's formatPaise; the big number stays whole rupees. READ
- App setup: apps/mobile/metro.config.js wraps `getDefaultConfig(__dirname)` with Reanimated then Uniwind; "withUniwindConfig must stay the outermost wrapper". apps/mobile/tsconfig.json extends expo/tsconfig.base, paths `@/*`, `@/assets/*`. Root tsconfig excludes "apps". No npm workspaces. READ
- apps/mobile/AGENTS.md: fetch versioned Expo docs before touching Expo or Metro (`https://docs.expo.dev/versions/v58.0.0/`, monorepos: https://docs.expo.dev/guides/monorepos/). Suggested wiring (INFERRED): Metro `watchFolders` + resolver for `@spendura/engine` -> packages/engine, tsconfig `paths` `@spendura/engine` -> `../../packages/engine/src`. Pick the smallest working way, report which. READ
- Shahid runs the app with `cd apps/mobile && npx expo start -c` (PROJECT_STATE 2 Dec). READ

Files likely touched:
- apps/mobile/metro.config.js, apps/mobile/tsconfig.json (package.json only if a file: dependency is chosen)
- apps/mobile/src/data/shahidData.ts (new: builds PlanInput for a given balance, today and balanceAsOf)
- apps/mobile/src/data/homeFromEngine.ts (new: Plan -> HomeData, no money maths)
- apps/mobile/src/data/fakeHome.ts (types kept or moved; fake numbers removed)
- apps/mobile/src/lib/money.ts (paise: Phrase parts carry paise, formatting via formatPaise)
- apps/mobile/src/app/(tabs)/index.tsx, apps/mobile/src/components/CountUpRupees.tsx, apps/mobile/src/components/ListRow.tsx
- apps/mobile/src/app/style-check.tsx (Engine check card)

Done means:
- `@spendura/engine` imports work in apps/mobile (typecheck and Metro).
- Home: today = toIndiaDate(new Date()); status, big number (floorToRupees of safeToSpendToday), days left and salary date (cycle), Paid rows, Set aside rows, kept and free lines, short banner and "What I did for you" rows all come from the engine Plan. Paid = bills the engine counts as already paid this cycle (Claude subscription). Set aside = non-spending buckets with planned > 0, amount = planned, due date from dueDates. Free line = spending bucket. Decisions rows show the engine's own sentence and amount, icon by decision kind.
- No hand-typed money numbers left in apps/mobile/src/data. Amounts other than the big number show paise when not .00 (AirFiber ₹706.82 where it appears).
- Preview buttons (`previewStates`, `setStatus`) removed from Home; Home has no status switch.
- If safeBuildPlan fails, Home shows the error text, not a crash.
- Style check "Engine check" card: 3 rows (₹9,000 / ₹6,800 / ₹200 on 28 Nov), each with status, safe to spend, days left, shortfall; report compares with the expected numbers above.
- Report lists Home's engine numbers for ₹18,000 on the day /do runs (status, safe to spend, days left, set-asides, free).
- Nothing under packages/engine changes.
- Verify with: `cd apps/mobile && npx tsc --noEmit` (no errors) and `npm run typecheck` at the root (no errors). Then phone check by Shahid (`cd apps/mobile && npx expo start -c`): Home shows today's numbers with no red screen; Style check card shows numbers. Record the result in PROJECT_STATE Done log.

Out of scope:
- Saving data (no DB, no API, no AsyncStorage); the balance and bills are in code.
- Engine changes: 28-day bills, monthly saving goals, Emergency money offer, next salary plan screen.
- Salary late and Unpaid leave sheets, Quick add, other tabs.
- npm workspaces, packages/shared, apps/api.

Safety notes: No DB, no migrations, no secrets. Engine files read only (CLAUDE.md: engine changes need a test). The kept line total ("₹X is spread across...") has no single engine field: if a sum of bucket planned values is needed, state it in the report as a display total of engine numbers, not new money logic, so audit can check it. Shahid's real balance goes into app code in a private repo (docs already hold his real amounts, PLAN 29 Nov). Use `npx expo install` for any Expo package; none expected. Do not run the full test suite.
Status: accepted
