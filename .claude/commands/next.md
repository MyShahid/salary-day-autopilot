---
name: next
description: Accept the last audited Spendura task, then plan the single next task. Run as /next.
disable-model-invocation: true
---

Running /next means Shahid accepted the last task if its audit says "looks good".

A. Close the last task:
1. Find the newest task with Status done-pending-audit and its docs/audits file.
2. If the verdict is "looks good": set Status accepted, add one line to "Done log" in docs/PROJECT_STATE.md, then make a LOCAL commit of exactly that task's files plus its task, report and audit files. Message: "[task title] (task NNN)". Never push.
3. If the verdict is "needs a fix" or "do not continue": the next task fixes only those findings. Do not commit.

B. Plan ONE next task. Do not start it.
1. FIRST, with the Read tool: docs/PROJECT_STATE.md, docs/reports/000-survey.md, and the docs/PLAN.md section for the current phase. Decide the task only after reading them.
2. Check the work does not already exist: grep the code, `git log --oneline -20`, existing docs/tasks files.
3. Pick ONE task that fits one session (aim: under 10 files). If the phase step is bigger, split it and take only the first part.
4. Write docs/tasks/NNN-short-slug.md (NNN = next number, 3 digits) with the template below, and update "Next step" in PROJECT_STATE.md. Edit no other file.
5. Print in chat, max 8 lines: what was committed (hash + message), next task number, title, why (2 lines), and any question only Shahid can answer. Then stop.

Template:

```
# NNN: [title]
Type: investigation | implementation | small change
Goal: [one sentence]
Context facts: [copy here every fact /do needs from the survey, draft, plan or code, each with its source (file + section). /do reads ONLY this task file, so it must be complete]
Files likely touched: [list]
Done means:
- [checkable item]
- Verify with: [exact command, single test file / typecheck / lint]
Out of scope: [list]
Safety notes: [DB, migrations, secrets, engine]
Status: proposed
```

Shahid approves by saying "approved"; then set Status: approved.
