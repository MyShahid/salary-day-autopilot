---
name: release
description: Push a batch of accepted Spendura work, only when Shahid asks. Run as /release.
disable-model-invocation: true
---

Only runs when Shahid types /release. Never suggest shipping yourself.

1. List what is not pushed yet: `git fetch origin`, `git log origin/main..HEAD --oneline` (or against the branch's upstream). Every commit must belong to an accepted task. If a task is done-pending-audit or there are uncommitted changes, stop and report.
2. Set those tasks' Status: shipped. Add one "Shipped" line to docs/PROJECT_STATE.md (date + task numbers). Commit locally: "Ship tasks NNN to NNN". Never push.
3. Print these commands. Do not run them.

```
# Run in: C:\Users\Khan Shahid\Downloads\Project\salary-day-autopilot
cd "C:\Users\Khan Shahid\Downloads\Project\salary-day-autopilot"
git status
git log origin/main..HEAD --oneline
git pull --rebase origin main && git push -u origin [current branch]
```

   Then the merge step: `gh pr create --fill` and merge after CI passes, or the plain merge commands if CI does not exist yet.
4. Print the manual checks from the shipped tasks' audit files, combined, max 10 lines.

End every run with this footer, max 4 lines, plain English:
```
Done: [what this run did]
Project: [phase] | tasks accepted [N] | not shipped [N]
Next: [the exact command Shahid runs next]
Watch: [one risk or open question, or "none"]
```
