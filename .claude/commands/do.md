---
name: do
description: Carry out one approved Spendura task file and write its report. Run as /do NNN.
disable-model-invocation: true
argument-hint: NNN
---

Task file: docs/tasks/$ARGUMENTS-*.md

0. Git check: `git status`, `git fetch origin`, `git log origin/main --oneline -30`, and `git log --oneline -10 -- [files in the task]`. If there are uncommitted changes that are not from this task, stop and report.
1. If Status is not "approved", stop and ask Shahid to approve.
2. Read the whole task file with the Read tool. "Context facts" in it is your context. Read the code files you change in full before editing them. If a needed fact is missing from the task file, stop and ask; do not guess.
3. Stay on the current branch. If it is main, stop and ask Shahid for a working branch name.
4. Type "investigation": no code edits. Only write the report.
5. Do only what the task says. Anything else you notice goes under "Found, not fixed".
6. Engine change: write or update a failing test first, then change the code.
7. Verify with the exact command in "Done means". Single test files, typecheck, lint only. No full suite, seed, migrate or db push unless the task says so and Shahid approved it.
8. Do not commit or push.
9. Write docs/reports/$ARGUMENTS-<slug>.md, using the same slug as the task file name:
   - Summary (max 3 lines)
   - Step 0 result
   - Files changed, one line each
   - Commands run with key output (trimmed)
   - Done means: each item PASS or FAIL with evidence
   - Found, not fixed
   - Could not verify
   Tag every claim READ or INFERRED. Never write "consistent with".
10. Set task Status: done-pending-audit.
11. Print only the 3-line summary and: "/clear, then /audit $ARGUMENTS".

End every run with this footer, max 4 lines, plain English:
```
Done: [what this run did]
Project: [phase] | tasks accepted [N] | not shipped [N]
Next: [the exact command Shahid runs next]
Watch: [one risk or open question, or "none"]
```
