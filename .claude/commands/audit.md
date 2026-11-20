---
name: audit
description: Independent review of a finished Spendura task in a fresh context. Run as /audit NNN.
disable-model-invocation: true
context: fork
agent: auditor
background: false
argument-hint: NNN
---

Audit task $ARGUMENTS. You have no conversation history. Read everything yourself.

1. Read docs/tasks/$ARGUMENTS-*.md, docs/reports/$ARGUMENTS.md and CLAUDE.md.
2. The task's change is the uncommitted work (earlier tasks are already committed). Check it: `git status`, `git diff`, and read every untracked file the report lists. Check each report claim against the real files, not the report.
3. You may re-run the "Verify with" command only if it is a single test file, typecheck or lint. Never the full suite, a seed, migrate or db push.
4. Check:
   - Step 0 git check was done
   - Spot-check 3 "Context facts" in the task file against their source file and the code
   - Every "Done means" item is really met
   - Scope: no files or changes outside the task
   - Nothing already accepted was changed
   - Safety: no DB writes, secrets, destructive commands
   - Engine logic change has a test proving it
   - Migrations additive only
   - Claims tagged READ or INFERRED, no "consistent with"
5. Flag only issues that affect correctness, safety or the task requirements. Style ideas go under "Optional", max 3.
6. Write docs/audits/$ARGUMENTS.md:
   - Verdict: looks good | needs a fix | do not continue
   - Findings: file:line, what is wrong, why it matters, READ or INFERRED
   - Optional
   - Manual check for Shahid: in-app path with arrows (Settings → Bills → Add) or exact command, and what he should see
7. Return max 10 lines: verdict, one line per finding, then "Reply OK, then /next" (looks good) or "/next will plan the fix".
