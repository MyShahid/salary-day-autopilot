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

1. Read docs/tasks/$ARGUMENTS-*.md, docs/reports/$ARGUMENTS-*.md (same slug as the task file) and CLAUDE.md.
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
5. You are the lead reviewer. Decide every finding yourself; never hand Shahid a list to choose from. Each finding gets one decision:
   - QUICK FIX: wrong or misleading text in docs, or a tiny in-scope slip (few lines, no code logic). /next applies it.
   - NEW TASK: needs code change, tests or thought. /next plans it as the next task.
   - IGNORE: give the one-line reason (no impact, out of scope, or a known limit, e.g. file was untracked so no baseline).
   Report only what affects correctness, safety, the task, or future tasks (a wrong doc misleads later tasks, so it counts).
6. Write docs/audits/$ARGUMENTS.md:
   - Verdict: looks good | looks good with quick fixes | needs a fix | do not continue
   - Findings: file:line, what is wrong, why it matters, READ or INFERRED, decision
   - Quick fixes: exact edit for each (file, old text, new text)
   - Manual check for Shahid: in-app path with arrows (Settings → Bills → Add) or exact command, and what he should see. Skip for docs-only tasks.
7. Return max 10 lines: verdict, one line per finding with its decision, then "Reply OK, then /next".

End every run with this footer, max 4 lines, plain English:
```
Done: [what this run did]
Project: [phase] | tasks accepted [N] | not shipped [N]
Next: [the exact command Shahid runs next]
Watch: [one risk or open question, or "none"]
```
