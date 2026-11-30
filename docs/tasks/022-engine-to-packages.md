# 022: Move the engine to packages/engine, tests included
Type: small change
Goal: Move the 8 engine files and all 7 test files from src/lib/engine to packages/engine with git history kept, cut the tests' link to src/lib/sample-data.ts, and keep every engine test and the typecheck passing, with no engine logic change.

Context facts:
- Order decided (Shahid, 29 Nov, kept 29 Nov "keep the order"): feature list (task 021, accepted), then engine moves to packages/engine, then delete src/ in its own task, then the engine rules task, then the engine in the app with paise on screen. READ (docs/PLAN.md section 6)
- Target layout: packages/engine = the money engine + its tests, shared by app and API. Tooling planned: pnpm workspaces + Turborepo. READ (docs/PLAN.md section 8). Setting up pnpm or Turborepo is NOT part of this task (Foundation phase, PLAN section 10). INFERRED
- Engine files today (READ, ls 30 Nov): src/lib/engine/{dates, format, index, invariant, next, plan, types, validate}.ts and src/lib/engine/__tests__/{balance, dates, format, late, next, plan}.test.ts + fixtures.ts.
- Engine source files import only each other with relative "./" paths; no Prisma, Next, env or Node imports. READ (survey section 3 "Imports and purity"; grep 30 Nov found no "../" import in src/lib/engine/*.ts)
- Test imports are relative: "../plan", "../types", "./fixtures" etc. and "vitest". READ (grep 30 Nov). Keep the same folder shape (src/ + src/__tests__/) so these stay valid.
- fixtures.ts:1 imports `buildSampleData` from "../../sample-data" (src/lib/sample-data.ts), which imports `Prisma` types from @prisma/client. This blocks the move (CLAUDE.md Gotchas). READ
- fixtures.ts `arjun()` (lines 10-25) calls `buildSampleData(new Date("2026-10-31T10:00:00Z"))` and converts every money field from rupees to paise with `paise = rupees * 100`. READ
- The sample rows in src/lib/sample-data.ts:14-45 (READ), rupees:
  - profile: salaryAmount 45000, payDay 7, currentBalance 0
  - bills (in order, priority 1-7): Rent 15000 day 1 monthly; Bike EMI 6000 day 5 monthly; Money sent home 5000 day 10 monthly; Phone and internet 1000 day 10 monthly; Groceries and commute 8000 day 1 monthly isVariable true; Credit card 0 day 22 monthly isVariable true; Bike insurance 4800 day 15 dueMonth 2 yearly. Others isVariable false.
  - incomes: Roommate share 3000, expectedDay 15, monthly, isReliable false
  - goals: Laptop, targetAmount 60000, savedAmount 12000, deadline `new Date(Date.UTC(nextYearIndia(now), 3, 1))` (1 April next year, India time; with the fixture date 31 Oct 2026 that is 1 April 2027).
- Plan for fixtures: add packages/engine/src/__tests__/sample-data.ts, a plain copy of those rows (no Prisma import, typed with engine types or `as const`), and point fixtures.ts at it. Do not change src/lib/sample-data.ts (web sign-up and scripts/create-demo.ts still use it until src/ is deleted). Keep fixtures' rupees-to-paise conversion so every test number stays the same. INFERRED plan
- The web app imports the engine only as `@/lib/engine/<file>` (9 files: app/page.tsx, app/settings/page.tsx, components/home/LogEventForm.tsx, components/home/NextSalaryCard.tsx, components/plan/DecisionList.tsx, lib/events.ts, lib/format-ui.ts, lib/plan-service.ts, lib/validation.ts). READ (grep 30 Nov)
- Root tsconfig.json: `"paths": { "@/*": ["./src/*"] }`, include `**/*.ts`, exclude `node_modules`, `apps`. READ. Plan: add `"@/lib/engine/*": ["./packages/engine/src/*"]` next to `@/*`; TypeScript picks the longest matching prefix, so the 9 web files keep compiling with no edits. INFERRED (TypeScript paths rule), check with typecheck.
- Vitest has no config; it finds *.test.ts anywhere outside node_modules, so tests run from the new path. INFERRED (Vitest defaults)
- After task 020: 79 engine tests pass (plan 27 incl. it.each with 2, format 17, dates 11, balance 10, next 10, late 4). READ (audit 020, report 021 B5)
- `engine/index.ts` is never imported today (CLAUDE.md Gotchas). It becomes the package entry. READ
- Root package.json has no workspaces; npm is used (package-lock.json). apps/mobile has its own package.json and node_modules. READ (ls 30 Nov). The engine has no dependencies, so packages/engine needs no install. INFERRED
- CLAUDE.md lines to update after the move (READ): Commands "Tests live in src/lib/engine/__tests__/"; Gotchas "Engine test fixtures.ts imports `../../sample-data` ... cannot move to packages/engine until fixed" and "`engine/index.ts` is never imported. The app imports engine files directly."

What to do:
1. `git mv` the 8 source files to packages/engine/src/ and the 7 test files to packages/engine/src/__tests__/ (history kept).
2. Add packages/engine/src/__tests__/sample-data.ts (copy of the rows above, no Prisma) and change fixtures.ts line 1 to import it. No other test edit.
3. Add packages/engine/package.json: `"name": "@spendura/engine"`, `"private": true`, `"version": "0.1.0"`, `"main": "src/index.ts"`, `"types": "src/index.ts"`, no dependencies.
4. Root tsconfig.json: add the `@/lib/engine/*` path.
5. CLAUDE.md: update the 3 lines listed above to the new paths (fixtures gotcha now fixed; index.ts is the package entry but nothing imports it yet).
6. Write the report.

Files likely touched:
- src/lib/engine/*.ts -> packages/engine/src/*.ts (8, moved)
- src/lib/engine/__tests__/* -> packages/engine/src/__tests__/* (7, moved; fixtures.ts line 1 edited)
- packages/engine/src/__tests__/sample-data.ts (new)
- packages/engine/package.json (new)
- tsconfig.json
- CLAUDE.md
- docs/reports/022-engine-to-packages.md (new)

Done means:
- src/lib/engine/ no longer exists; packages/engine/src has the 8 files and __tests__ the 7 + sample-data.ts.
- `git log --follow` shows old history for packages/engine/src/plan.ts.
- `git diff -M --stat` shows the 15 files as renames; the only content changes in moved files are fixtures.ts line 1.
- No file under packages/engine imports from src/, @prisma/client, next or "@/".
- All 6 test files pass from the new path, 79 tests total.
- Typecheck clean with the web app still importing `@/lib/engine/...`.
- Verify with: `npx vitest run packages/engine/src/__tests__/plan.test.ts`, then the same for balance, dates, format, late and next; `npm run typecheck`; `grep -rn "prisma\|@/\|from \"next" packages/engine`.

Out of scope:
- pnpm workspaces, Turborepo, a build step, publishing the package.
- Using the engine in apps/mobile (Metro config) or in an API.
- Any engine logic change, renames inside files, index.ts content changes.
- Deleting src/ or src/lib/sample-data.ts, editing web app files.
- packages/shared, the ₹1 crore cap, paise DB columns.
- Running `npm test` (full suite).

Safety notes: Engine logic unchanged, so no new test is needed; the existing 79 tests prove it. No DB, no migration, no seed, no secrets. If typecheck fails because of the paths alias, stop and report; do not edit the 9 web files.
Status: accepted
