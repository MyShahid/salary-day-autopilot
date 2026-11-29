# Report 004: Low-fi wireframes part 1: Onboarding, Home, Quick add

## Summary
Wrote docs/design/wireframes.md: 4 onboarding steps, Home and Quick add sheet as ASCII wireframes, plus 5 open questions.
All Done-means checks pass. 201 lines, 7 sections, 6 Story lines. READ (commands below)
Layout, copy and sample amounts are INFERRED (design judgment). Sample amounts are not engine output.

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- Uncommitted: docs/PROJECT_STATE.md ("Next step" says task 004 approved) and untracked docs/tasks/004-wireframes-part-1.md. Both from /next for this task, so not foreign. READ (git diff)
- git fetch origin ran with no error. origin/main top is 3bf7e44. READ
- No earlier commits touch the task files. READ (git log -- files)
- Task Status was "approved". READ

## Files changed
- docs/design/wireframes.md (new)
- docs/reports/004-wireframes-part-1.md (new, this file)
- docs/tasks/004-wireframes-part-1.md (Status line only)

## Commands run
- `grep -c "^## " docs/design/wireframes.md` -> 7. READ
- `grep -c "^Story:" ...` -> 6. `grep -c "^Notes:" ...` -> 6. READ
- `wc -l ...` -> 201. READ
- Em dash grep on both files (task command) -> nothing, exit 1. READ (run after this report was written)
- `grep -nE "[0-9]\.[0-9]"` on wireframes -> nothing. READ
- Out-of-scope word grep (categor, chart, sms, upi, receipt, monthly review, afford, pdf, hindi, widget, accounts) -> nothing. READ
- awk count of lines per fenced block -> 17 15 17 18 25 21; no line over 36 chars. First run had Home at 26; one blank line removed. READ

## Done means
- Exactly 7 "## " sections: PASS (grep prints 7). READ
- Every screen section has one fenced block, a Story line and a Notes line: PASS (6 blocks, 6 Story, 6 Notes). READ
- Onboarding collects salary, payday (step 1), current balance (step 2), rent, EMIs (step 3), bills (step 4): PASS. READ (file)
- Home covers safe to spend today, days to salary, reason, set-asides, decisions, late salary and unpaid leave entry (two buttons under days to salary): PASS. READ (file)
- Quick add covers free text box, 5 entry types, AI confirm step (amount, type, note editable, Save), undo after save: PASS. READ (file)
- No v1.1, v2 or Not doing feature: PASS (word grep empty). READ. "Card spend" is a v1 entry type, not multiple cards. READ (PLAN section 6 in task)
- No amount has decimals: PASS (grep empty). READ
- Max 25 lines per block, max 220 lines total: PASS. READ

## Found, not fixed
- Undo of "Salary received" does not restore unpaid leave days or next salary date. Raised as an open question, not fixed. READ (CLAUDE.md Gotchas)
- Payday on a holiday or Sunday: the wireframe does not say which day the plan uses. Engine behaviour not checked. INFERRED gap, raised as an open question
- The late salary and unpaid leave sheets (opened from Home) are not wireframed and are not listed in task 005 either. INFERRED gap
- Home sample numbers (₹640 a day from ₹11,520 over 18 days) are simple division. The real engine may split money differently (living, buffer buckets). INFERRED

## Could not verify
- Whether 36 characters fit a real phone at the final font size (no device). INFERRED
- Whether Clerk's screen allows the "Apple when iOS ships" order without extra setup. Not checked.
- Whether "left after bills" wording matches the competitor takeaway intent (header used, not a per-row label). INFERRED
