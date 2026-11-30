# 023: Delete the old web app (src/) and its Next.js setup
Type: small change
Goal: Remove src/, scripts/create-demo.ts and the Next.js config and dependencies, keep prisma/ and packages/engine working, and leave typecheck clean and all 79 engine tests passing.

Context facts:
- Decided (Shahid, 29 Nov): web app scrapped; order: feature list (021), engine to packages/engine (022), then delete src/ in its own task, keeping prisma/schema.prisma for apps/api. READ (docs/PLAN.md section 6, "Web app scrapped")
- Task 022 accepted 30 Nov, commit 1111aef: engine and 7 test files in packages/engine/src, test fixtures use `__tests__/sample-data.ts` (no Prisma, no src import). READ (git log, docs/audits/022.md)
- Delete checklist, docs/reports/021-web-app-feature-list.md "Safe to delete src/ when" (READ), and how this task meets each line:
  1. packages/engine with 8 files + 7 tests passing: done in 022. READ
  2. Fixtures no longer import src/lib/sample-data.ts: done in 022. READ
  3. validation.ts, events.ts, service-result.ts, format-ui.ts: NOT copied now. They are rebuilt later in packages/shared / apps/api from report 021 Tables B and C (every rule with file:line) and from git history (last copy in commit 1111aef). Write this in the report. INFERRED plan
  4. `todayInIndia` is a one-liner: `export const todayInIndia = (): ISODate => toIndiaDate(new Date())!;` (src/lib/plan-service.ts:16). `toIndiaDate` already lives in packages/engine/src/dates.ts:108. So its home is the engine's toIndiaDate; apps/api rebuilds the one-liner. No engine change in this task. READ (code), INFERRED (plan)
  5. prisma/ (schema.prisma, 4 migrations, migration_lock.toml) stays at the repo root, untouched, until apps/api exists. INFERRED plan
  6. package.json scripts: remove `dev`, `build`, `start`, `demo:create`. Keep `typecheck`, `test`, `postinstall` (prisma generate, prisma stays), `db:migrate`, `db:deploy`. READ (package.json)
  7. tsconfig paths: remove both `@/lib/engine/*` and `@/*` (nothing uses them after the delete). READ (tsconfig.json)
  8. Dependencies: remove next, react, react-dom, bcryptjs, jose (deps) and @tailwindcss/postcss, tailwindcss, @types/react, @types/react-dom, tsx (devDeps). Keep @prisma/client, zod, prisma, typescript, vitest, @types/node. tsx is used only by demo:create. READ (package.json scripts)
  9. Report 021 stays in docs/. READ
  10. Shahid confirms nobody uses the 100x-off web app: confirmed 30 Nov ("approved, no one uses the web app"). READ (chat)
- src/ has 53 tracked files (find src -type f, 30 Nov). READ
- scripts/create-demo.ts imports `../src/lib/auth/password` and `../src/lib/sample-data`, so it breaks without src/. Delete it; store reviewer demo login gets rebuilt for Clerk later (report 021 B7, M11). READ
- Next.js files at repo root: next.config.ts (tracked, empty config), postcss.config.mjs (tracked, Tailwind only), next-env.d.ts (untracked, gitignored), .next/ (gitignored), tsconfig.tsbuildinfo (gitignored). READ (git ls-files, .gitignore, survey section 1)
- Root tsconfig.json today (READ): `"plugins": [{ "name": "next" }]`, `"include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"]`, `"exclude": ["node_modules", "apps"]`, `"jsx": "preserve"`, `"incremental": true`, lib dom + esnext. Change: remove the next plugin, the two paths, and `next-env.d.ts` and `.next/types/**/*.ts` from include. Leave other options as they are.
- Engine files import only each other with relative paths; no `@/` import under packages/engine. READ (audit 022 grep)
- After the delete, the only *.test.ts outside apps/ and node_modules are the 6 engine test files, 79 tests. READ (audit 020, report 022)
- CLAUDE.md lines that mention the web app (READ, CLAUDE.md):
  - Stack "Today: Next.js 15.5 web app, React 19, ... Tailwind 4, ..." -> describe what is left (engine package, Prisma schema, Expo app).
  - Commands: `npm run dev`, `npm run build`, `npm run start`, `npm run demo:create` lines -> remove. `npm test` "(57 tests)" -> "(79 tests)".
  - Gotchas: line 40 (src/lib/sample-data.ts still used by web sign-up and create-demo; `@/lib/engine/*` path) -> engine tests' sample-data copy is the only copy. Line 41 "The app imports engine files directly" -> nothing imports the engine yet.
  - Gotchas that describe deleted web code (inferKind is engine, keep; Events link by note text, keep, it is the DB model; salary_received clears leave in plan-service.ts; Route handlers do no auth; todayInIndia in plan-service.ts): rewrite the 3 web-only ones as "web app (deleted in task 023) did X; rebuild in apps/api" or remove them, keeping the rule facts. Keep the line short.
- README.md describes the web app (npm run dev, src/ paths). Out of scope; list under "Found, not fixed". READ
- No vitest config, no lint. READ (CLAUDE.md)

What to do:
1. Step 0: git status, note uncommitted files (expect only apps/mobile/src/uniwind-types.d.ts line endings).
2. `git rm -r src scripts/create-demo.ts next.config.ts postcss.config.mjs`. Delete untracked next-env.d.ts, tsconfig.tsbuildinfo, .next/ (local build output).
3. Edit tsconfig.json as above.
4. `npm uninstall next react react-dom bcryptjs jose @tailwindcss/postcss tailwindcss @types/react @types/react-dom tsx` and remove the 4 scripts from package.json. If npm uninstall fails (network or lockfile), stop and report; do not hand-edit package-lock.json.
5. Edit CLAUDE.md lines listed above.
6. Write docs/reports/023-delete-web-app-src.md with the checklist ticked line by line (READ / INFERRED).

Files likely touched:
- src/ (53 files, deleted), scripts/create-demo.ts (deleted), next.config.ts, postcss.config.mjs (deleted)
- tsconfig.json, package.json, package-lock.json
- CLAUDE.md
- docs/reports/023-delete-web-app-src.md (new)

Done means:
- src/, scripts/create-demo.ts, next.config.ts, postcss.config.mjs gone; prisma/ and packages/engine unchanged (`git status prisma packages` empty).
- package.json has no next, react, react-dom, bcryptjs, jose, tailwind, @types/react*, tsx, and no dev/build/start/demo:create scripts.
- `grep -rn "@/\|src/lib" --include=*.ts --include=*.json . --exclude-dir=node_modules --exclude-dir=apps --exclude-dir=docs` finds nothing.
- `npm run typecheck` clean.
- All 6 engine test files pass, 79 tests.
- Verify with: `npm run typecheck`; `npx vitest run packages/engine/src/__tests__/plan.test.ts`, then balance, dates, format, late, next one by one; `npx prisma validate` (schema still valid, no DB connection).

Out of scope:
- packages/shared, apps/api, copying validation.ts or other src code anywhere.
- Moving prisma/, any schema or migration change, paise DB columns, ₹1 crore cap.
- Engine changes (todayInIndia, rules task).
- README.md rewrite, pnpm workspaces, Turborepo.
- apps/mobile (its own package.json and node_modules are not touched).
- Running `npm test` (full suite).

Safety notes: No DB write, no migration, no seed. `npx prisma validate` reads the schema only; if it needs DATABASE_URL and fails for that, record it and move on, never open .env. No secrets. No engine logic change, so no new test. Deleting src/ is undone only by git, so check `git status` is clean except the listed files before `git rm`.
Status: accepted
