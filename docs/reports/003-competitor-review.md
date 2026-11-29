# Report 003: Competitor review of 4 money apps

## Summary
Wrote docs/design/competitor-review.md: YNAB, Goodbudget, Money Manager (Realbyte), Axio, each with Good, Bad, Copy, Pitch, Complaints, plus Takeaways and What makes Spendura different.
All Done-means checks pass. 69 lines, 6 sections. READ (commands below)
Most Copy, Takeaway and difference lines are INFERRED (design judgment). Several sources are review or competitor blogs and are flagged in the file.

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- Uncommitted: docs/PROJECT_STATE.md (only "Next step" line, says task 003 approved) and untracked docs/tasks/003-competitor-review.md. Both from /next for this task, so not foreign. READ (git diff)
- git fetch origin ran with no error. origin/main top is 3bf7e44. READ
- Task Status was "approved". READ

## Files changed
- docs/design/competitor-review.md (new)
- docs/reports/003-competitor-review.md (new, this file)
- docs/tasks/003-competitor-review.md (Status line only)

## Commands run
- 8 WebSearch queries, app names and features only, no user or project details. READ
- `grep -c "^## " docs/design/competitor-review.md` -> 6. READ
- `grep -c "^Copy:" ...` -> 8. READ
- `grep -c "^Complaints:" ...` -> 12. READ
- `wc -l ...` -> 69. READ
- Em dash grep on both files (task command) -> nothing, exit 1. READ (run after this report was written)

## Done means
- Exactly 6 "## " sections: PASS (grep prints 6). READ
- Each app has Good, Bad, Copy, Pitch, Complaints: PASS (2+ Copy and 3 Complaints per app, 1 Pitch each). READ
- Every Copy line names a story or wireframe screen: PASS (each has "story N" and/or a screen name). READ
- No Copy or difference bullet uses a v1.1, v2 or Not doing feature: PASS. Calendar view and SMS tracking appear only as Good lines, not Copy. Third difference bullet says "no SMS reading", an absence, not a feature. READ (file); auditor may judge this wording
- Every difference bullet points to a complaint or pitch above: PASS (each names the app and complaint). READ
- Every claim tagged READ (with URL) or INFERRED: PASS. READ
- 80 lines or fewer: PASS (69). READ
- No em dash in both files: PASS. READ

## Found, not fixed
- READ tags mean "seen in a search result snippet", not a full page read. No page was fetched. READ
- Goodbudget free-tier limits conflict across sources (10+10 vs 20 envelopes); file avoids exact numbers. READ
- Money Manager result indices in search output were ambiguous; URL-to-claim mapping for its Good/Complaints lines may be off by one listing (both are the same app's store pages). INFERRED
- YNAB June 2026 redesign complaint rests on one secondary source. READ
- Axio complaints evidence is thin (one consumercomplaints.in post); two Axio complaints are INFERRED. READ

## Could not verify
- Current store ratings and review text on Google Play (not searched directly). INFERRED gap
- "Money Manager is popular in India". INFERRED
- Whether "Not doing" in the difference bullets should exclude mentioning SMS at all.
