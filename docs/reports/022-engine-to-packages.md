# 022 report: Move the engine to packages/engine, tests included

## Summary
The 8 engine files and 7 test files moved with `git mv` to packages/engine/src and src/__tests__. Tests now use a Prisma-free copy of the sample rows. All 79 engine tests pass from the new path and typecheck is clean with no web file edited.

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- `git fetch origin` ran; origin/main top is 359d54c (merge of task/001), local is 3 commits ahead (019, 020, 021). READ
- Uncommitted before start: docs/PROJECT_STATE.md (the /next line that proposes task 022, so part of this task's setup), docs/tasks/022-engine-to-packages.md (this task), apps/mobile/src/uniwind-types.d.ts (listed as modified but `git diff --stat` shows no content change, only an LF/CRLF warning). READ. Treated as not blocking. INFERRED (line endings only)
- Last commits touching the engine: e5f1788 (020), 6ecbc6a (019), 16d08a7 (014). READ

## Files changed
- src/lib/engine/{dates,format,index,invariant,next,plan,types,validate}.ts -> packages/engine/src/ (8, `git mv`, no content change). READ
- src/lib/engine/__tests__/{balance,dates,format,late,next,plan}.test.ts, fixtures.ts -> packages/engine/src/__tests__/ (7, `git mv`). READ
- packages/engine/src/__tests__/fixtures.ts: line 1 only, `"../../sample-data"` -> `"./sample-data"`. READ (git diff)
- packages/engine/src/__tests__/sample-data.ts (new): same rows as src/lib/sample-data.ts:14-45, typed with engine types, no Prisma, same `buildSampleData(now)` name and `{ profile: { create }, bills: { create }, ... }` shape. READ
- packages/engine/package.json (new): name @spendura/engine, private, 0.1.0, main/types src/index.ts, no dependencies. READ
- tsconfig.json: paths now `"@/lib/engine/*": ["./packages/engine/src/*"], "@/*": ["./src/*"]`. READ
- CLAUDE.md: Commands test path line, and the 2 Gotchas lines (fixtures gotcha marked fixed, index.ts is the package entry but not imported). READ
- Empty folders src/lib/engine/__tests__ and src/lib/engine removed (`rmdir`). READ

## Commands run
- `git mv` x15: no errors. READ
- `npx vitest run packages/engine/src/__tests__/plan.test.ts`: 27 passed. READ
- same for balance: 10 passed; dates: 11 passed; format: 17 passed; late: 4 passed; next: 10 passed. Total 79. READ
- `npm run typecheck` (tsc --noEmit): no output, `npx tsc --noEmit` exit 0. READ
- `grep -rn "prisma\|@/\|from \"next" packages/engine`: no matches, exit 1. READ
- `git diff -M --cached --stat`: 15 renames, `0 insertions, 0 deletions`. READ
- `git log --follow --oneline -- packages/engine/src/plan.ts`: empty (not committed yet). `git log -- src/lib/engine/plan.ts`: e5f1788, 16d08a7, 87e247b... READ

## Done means
- src/lib/engine/ no longer exists; packages/engine/src has 8 files, __tests__ has 7 + sample-data.ts: PASS. READ (ls)
- `git log --follow` shows old history for packages/engine/src/plan.ts: COULD NOT VERIFY before a commit. The index records plan.ts as an R100 rename with 0 line changes, so `--follow` should show history after the /release commit. INFERRED
- `git diff -M --stat` shows 15 renames, only content change is fixtures.ts line 1: PASS. Staged diff: 15 renames, 0 changes; working diff: fixtures.ts 1 line (+1 -1). READ
- No file under packages/engine imports src/, @prisma/client, next or "@/": PASS. READ (grep empty; fixtures now imports ./sample-data)
- All 6 test files pass from the new path, 79 tests: PASS (27+10+11+17+4+10). READ
- Typecheck clean with the web app still importing `@/lib/engine/...`: PASS, no web file edited. READ

## Found, not fixed
- `npm run build` (Next.js) was not run. Next reads tsconfig paths, but files outside src/ under packages/ may need `transpilePackages` or similar in a real build. INFERRED, unchecked.
- src/lib/sample-data.ts and the test copy can now drift apart. Fine until src/ is deleted (next task). INFERRED
- apps/mobile/src/uniwind-types.d.ts shows as modified with no content diff (line endings). Left as is. READ

## Could not verify
- `git log --follow` on the new path (needs a commit, and /do does not commit).
- Next.js dev/build with the new path alias (not in Done means).
