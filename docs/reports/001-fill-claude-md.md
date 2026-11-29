# Report 001: Fill CLAUDE.md Commands and Gotchas

## Summary
- Filled "## Commands" in CLAUDE.md with all 9 scripts, the single-file test command, a "no lint" line and env var names. (READ)
- Added "## Gotchas" after "## Code rules" with 10 lines, all taken from the task file facts. (READ)
- `npx vitest run src/lib/engine/__tests__/dates.test.ts` passed, 11 of 11 tests. (READ)

## Step 0 result
- Branch: `task/001-fill-claude-md`, not main. (READ)
- `git status --short`: only `?? .claude/`, `?? CLAUDE.md`, `?? docs/`. These are the untracked workflow kit Shahid plans to commit in two commits, so I did not stop. (READ)
- `git fetch origin`: no output. `origin/main` top is `3bf7e44 Remove em dashes, nav layout`, 8 commits. (READ)
- `git log -- CLAUDE.md`: no history, the file is untracked. (READ)

## Files changed
- CLAUDE.md: I replaced the placeholder comment under "## Commands" with 12 lines and added a "## Gotchas" section of 10 lines. (READ)
- docs/reports/001-fill-claude-md.md: new, this report. (READ)
- docs/tasks/001-fill-claude-md.md: Status set to done-pending-audit. (READ)

## Commands run
- `git status --short`, `git branch --show-current`, `git fetch origin`, `git log origin/main --oneline -30`, `git log --oneline -10 -- CLAUDE.md`: results above. (READ)
- `npx vitest run src/lib/engine/__tests__/dates.test.ts`: `Test Files 1 passed (1)`, `Tests 11 passed (11)`, Vitest v5.0.5. (READ)
- `grep -c "—" CLAUDE.md`: 0. (READ)

## Done means
- PASS: Commands lists dev, build, start, typecheck, test, postinstall, db:migrate, db:deploy and demo:create, one line each. "Ask first" is on `npm test`, `db:migrate`, `db:deploy` and `demo:create`. The single-file command is the first line. (READ)
- PASS: The line "No lint script, no ESLint" is present. (READ)
- PASS: "## Gotchas" comes right after "## Code rules" and has 10 lines, under the limit of 12. Each line maps to one gotcha in the task facts. (READ)
- PASS: No other section changed. The only edit outside the two target sections is the removed placeholder comment, which sat inside Commands. CLAUDE.md has 0 em dashes. (READ)
- PASS: This report exists and tags each claim. (READ)
- PASS with a note: the vitest command passed. I used `git status --short` because the files are untracked. It shows only the 3 untracked paths that were already there, so the new report falls under `?? docs/`. A per-file diff is not possible for untracked files. (READ)

## Found, not fixed
- The /do command says the report goes in `docs/reports/001.md`, but the task file says `docs/reports/001-fill-claude-md.md`. I followed the task file, which also matches the `001-*.md` commit pattern in PROJECT_STATE. (READ)
- The vitest run also confirms the Vitest version from the survey (v5.0.5). (READ)

## Could not verify
- Whether the other 4 engine test files pass. I did not run them because the task did not ask me to. (READ)
- I did not check Hermes `Intl` support. That needs a device. (READ)
- I copied the gotcha facts from the task file and survey, without re-reading the source code. (INFERRED that they still hold, because no commits landed since the survey: origin/main is unchanged at 3bf7e44.)
