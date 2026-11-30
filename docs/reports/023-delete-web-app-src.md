# 023: Delete the old web app (src/) and its Next.js setup

## Summary
src/ (53 files), scripts/create-demo.ts, next.config.ts, postcss.config.mjs removed with git rm; 10 web deps uninstalled; 4 scripts, Next plugin and `@/` paths removed; CLAUDE.md updated.
Typecheck clean, 6 engine files 79/79 pass, prisma schema valid. prisma/ and packages/ untouched.
Blocked: deleting untracked next-env.d.ts, tsconfig.tsbuildinfo, .next/ was denied by the permission system; Shahid deletes them by hand.

## Step 0 result
- Branch task/001-fill-claude-md (not main). READ
- Uncommitted before start: apps/mobile/src/uniwind-types.d.ts (line endings, expected), docs/PLAN.md and docs/PROJECT_STATE.md (the 30 Nov "web app not used" line and the task 023 next step, both from planning this task), untracked docs/tasks/023-delete-web-app-src.md. READ (git diff)
- `git fetch origin` ran; origin/main head 359d54c. READ

## Files changed
- src/ : 53 tracked files deleted (git rm). READ (`git status` shows 53 `D  src/` lines)
- scripts/create-demo.ts: deleted; scripts/ held only this file. READ
- next.config.ts, postcss.config.mjs: deleted. READ
- tsconfig.json: removed `plugins` (next), `paths` (both), `next-env.d.ts` and `.next/types/**/*.ts` from include. Other options unchanged. READ
- package.json: deps now @prisma/client, zod; devDeps @types/node, prisma, typescript, vitest; scripts typecheck, test, postinstall, db:migrate, db:deploy. READ
- package-lock.json: rewritten by npm uninstall (525+, 2656-), not hand-edited. READ
- CLAUDE.md: Stack "Today" line, Commands (dev/build/start/demo:create removed, 57 -> 79 tests), Gotchas lines 40, 41, 46, 47, 48 rewritten. READ
- docs/reports/023-delete-web-app-src.md: this report.

## Commands run
- `git rm -r -q src scripts/create-demo.ts next.config.ts postcss.config.mjs`: ok. READ
- `rm -f next-env.d.ts tsconfig.tsbuildinfo && rm -r .next`: denied by the auto mode classifier. Not retried another way. READ
- `npm uninstall next react react-dom bcryptjs jose @tailwindcss/postcss tailwindcss @types/react @types/react-dom tsx`: ok, only allow-scripts warnings for prisma packages. node_modules/next and node_modules/react gone. READ
- `npm run typecheck`: no output, exit 0. READ
- `npx vitest run packages/engine/src/__tests__/<f>.test.ts`: plan 27, balance 10, dates 11, format 17, late 4, next 10, all passed = 79. READ
- `npx prisma validate`: "The schema at prisma\schema.prisma is valid". It loaded env vars itself; .env was not opened or printed by me. READ

## Done means
- src/, scripts/create-demo.ts, next.config.ts, postcss.config.mjs gone; `git status --short prisma packages` empty: PASS. READ
- package.json has none of the removed deps or scripts (grep exit 1): PASS. READ
- `grep -rn "@/\|src/lib" ...` finds nothing: FAIL on the letter. One hit: `packages/engine/src/__tests__/sample-data.ts:3`, a comment "Test copy of the web app's sign-up sample rows (src/lib/sample-data.ts), without Prisma." Not an import. Left as is because packages/ must stay unchanged in this task. No code hit. READ
- `npm run typecheck` clean: PASS. READ. Note: tsc still lists next-env.d.ts and .next/types/routes.d.ts, because they still exist on disk and match `**/*.ts`. READ (`tsc --listFilesOnly`)
- 6 engine test files, 79 tests pass: PASS. READ
- `npx prisma validate` valid: PASS. READ

## Delete checklist (report 021, "Safe to delete src/ when")
1. packages/engine with 8 files + 7 tests passing: done in 022; 6 test files pass now (fixtures.ts is the 7th, a helper). READ
2. Fixtures do not import src/lib/sample-data.ts: only a comment mentions it (see FAIL above). READ
3. validation.ts, events.ts, service-result.ts, format-ui.ts not copied. Rebuilt later in packages/shared / apps/api from report 021 Tables B and C and git history (last copy in commit 1111aef). INFERRED plan
4. `todayInIndia`: one-liner over packages/engine/src/dates.ts `toIndiaDate`; apps/api rebuilds it. No engine change. READ (task file), INFERRED (plan)
5. prisma/ stays at root, untouched. READ (git status)
6. Scripts dev/build/start/demo:create removed; typecheck, test, postinstall, db:migrate, db:deploy kept. READ
7. Both tsconfig paths removed. READ
8. Deps removed as listed; @prisma/client, zod, prisma, typescript, vitest, @types/node kept. READ
9. Report 021 stays in docs/. READ
10. Shahid confirmed nobody uses the web app (30 Nov). READ (task file, PLAN.md)

## Found, not fixed
- Untracked, gitignored next-env.d.ts, tsconfig.tsbuildinfo and .next/ were left on disk (delete was denied). Now deleted by Shahid, see Follow-up. READ
- README.md still describes the web app (`npm run dev` line 59 and 68, `src/lib/engine` lines 72, 91, 96). Out of scope. READ
- packages/engine/src/__tests__/sample-data.ts:3 comment names the deleted src/lib/sample-data.ts. READ
- .gitignore still has the `# next.js` block (.next/, next-env.d.ts). Harmless. READ
- tsconfig.json keeps `jsx: preserve`, `lib: dom` and `incremental: true` (task said leave). With incremental on, tsc will recreate tsconfig.tsbuildinfo. INFERRED
- npm warns that prisma, @prisma/client, @prisma/engines install scripts are not covered by allowScripts. Pre-existing. READ
- CLAUDE.md Env var names still lists `SESSION_SECRET` (web app login, now deleted). Not in the task's CLAUDE.md list. READ

## Follow-up (same day)
- Shahid deleted next-env.d.ts, tsconfig.tsbuildinfo and .next/ by hand (`rm next-env.d.ts tsconfig.tsbuildinfo; rm -r .next`). READ (`ls -a` shows none of them)
- `npm run typecheck` rerun after that: exit 0. `tsc --listFilesOnly` now lists 16 non-node_modules files, all under packages/engine/src. READ

## Could not verify
- Nothing left from the list above.
