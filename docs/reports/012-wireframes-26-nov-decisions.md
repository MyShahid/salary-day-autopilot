# Report 012: Draw Shahid's 26 Nov decisions in the wireframes

## Summary
docs/design/wireframes.md now shows all 16 decisions from 26 Nov, plus the 28 Nov goal step, across onboarding (now 6 steps) and the existing screens. READ
It adds 5 new screens: Onboarding step 5, Onboarding step 6, Payday check-in, Salary day summary and Next-morning card. READ
Every Done-means check passes. In PLAN.md only the two section 6 lines changed in this run. READ

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- `git fetch origin` gave no output. origin/main head is 3bf7e44. READ
- Uncommitted changes before the run: docs/PLAN.md (the v1 scope Onboarding line, recording Shahid's 28 Nov approval of the goal step for this task), plus the untracked task files 012 and 013. All three belong to this task or are listed as allowed in Done means, so I went ahead. READ (git diff docs/PLAN.md)
- Last commits on the touched files: 5dbc2d9 and 288e811 (PLAN.md), b954f05 (wireframes, task 007). READ (git log)

## Files changed
- docs/design/wireframes.md: 26 Nov decisions drawn, 5 new sections, 580 lines grew to 843. READ (wc -l)
- docs/PLAN.md section 6: the "Leftover money" line and the "26 Nov decisions" line now say they are drawn in task 012. READ (git diff)
- docs/reports/012-wireframes-26-nov-decisions.md: this report (new).
- docs/tasks/012-wireframes-26-nov-decisions.md: Status set to done-pending-audit.

## Commands run
- `grep -c "^## " docs/design/wireframes.md` printed 22. READ
- `grep -c "^Story:" docs/design/wireframes.md` printed 21. READ
- `awk '/^```text/{f=1;next}/^```/{f=0}f && length($0)!=36' docs/design/wireframes.md` printed nothing (run after padding). READ
- `grep -n "Buffer\|Emergency buffer\|of 4" docs/design/wireframes.md` printed nothing. READ
- The em dash grep on wireframes.md and PLAN.md printed nothing. READ
- A helper script in the scratchpad padded the right border of the new block lines to 36 characters. sed then filled lone `|` lines. No project file other than wireframes.md was touched by these. READ
- `git status --short`: ` M docs/PLAN.md`, ` M docs/design/wireframes.md`, `?? docs/tasks/012-...`, `?? docs/tasks/013-...`, plus this report. READ
- The em dash grep on this report printed nothing (the command text is not quoted here so the check stays clean). READ

## Done means
- Onboarding: PASS. Every step reads "Step N of 6". Step 3 has the Add EMI form (amount, day, EMIs left marked optional, Last EMI month) and the confirm line "Ends 3 Dec 2027. 13 EMIs left." Its notes cover "Paid this month?", the optional start date and tenure, and Skip, add later. Step 4 has the 7 chips, the 5-choice How often picker, "When does it run out?" and [Don't know]. Step 5 has Emergency money (4 choices, none preselected) and an optional goal with [Skip]. Step 6 has the side income question, save % with ₹50 / ₹100 / ₹150 / ₹200, and the goal suggestion line. READ
- Home: PASS. Shows the "Emergency money ₹1,000" row, both decision 11 texts in a "-- Only with leave, top" section with [>] (tappable), the side-income line and the "Counted ₹800 from Rapido" decision line. A note points to the Payday check-in. READ
- Payday check-in: PASS. New section with [Yes, ₹29,000] [Different amount] [Not yet] and one note per path. READ
- Salary day summary and Next-morning card: PASS. Both new sections exist. The summary has Save all, Save part (5 / 10 / 15 / 20 % = ₹120 / ₹240 / ₹360 / ₹480, Custom) and Add to next cycle's spending. The card has Keep it and Move to savings, a ₹100 minimum and "ignore = keep". The notes say where each shows and that ₹X is engine output. READ
- Quick add: PASS. Has the [+ Rapido] [+ Freelance] chips, the bar "Saved ₹800 from Rapido. ₹80 went to Trip to Goa. [Undo]", the Salary received pre-fill line and a note on money to family. READ
- Bills: PASS. Has the 5-choice How often picker, "When does it run out?" with [Don't know], EMIs left for the EMI type, and the confirm lines. The note "every other type is monthly" is removed. Notes cover learning from Bill paid, the reminder and the two-recharges case. READ
- Incomes: PASS. Adds an "Irregular" row (Rapido, "Counted only when you log it."), [Irregular] in the form, and a note. READ
- Settings: PASS. Shows "Emergency money", a SIDE INCOME block with save % and goal, "Payday on a holiday [Before|After]" and "Leftovers [Ask me|Always keep|Always save]". The default note now says the engine default is ₹2,000 and the user picks the amount in step 5. READ
- Next salary plan: PASS. "Emergency money ₹2,000" row. READ
- Entry history: PASS. "Unpaid leave, 1 day [x]" row under 12 NOV. READ
- Unpaid leave sheet: PASS. A November 2026 calendar (1 Nov 2026 is a Sunday, READ via python datetime) marks 12U and 13?. It has the U / ? legend, the range line "Expected ₹28,000 to ₹29,000" and the Not sure hint. READ
- Open questions: PASS. The payday bullet and the goals bullet are each replaced by one line pointing to task 012. The other 4 bullets are unchanged. READ
- PLAN.md: PASS for the task run (only the two section 6 lines). After the run, 2 more section 6 lines were added at Shahid's request: the Not now decision and the Yearly-only-in-How-often decision (plus a pointer on the 25 Nov Type picker line). The diff also shows the earlier v1 scope Onboarding line, which was already changed before this run (see Step 0). READ
- All block lines are 36 characters: PASS (awk prints nothing). READ
- Blocks over 25 lines (reason: the screen needs the new decision content):
  - Onboarding step 3 (28): Add EMI form
  - Onboarding step 4 (34): chips and the How often picker
  - Onboarding step 6 (26): save % and the goal suggestion
  - Home (41): side-income line and leave variants
  - Quick add (28): chips and the side-income bar
  - Bills (40): How often, run-out date, EMIs left
  - Incomes (31): Irregular
  - Entry history (30): leave row
  - Settings (35): 3 new rules and the side income block
  - Unpaid leave sheet (27): calendar
  - READ (awk count)
- Notes over 4 bullets: Onboarding step 3 (6), step 6 (5), Home (9), Payday check-in (5), Quick add (8), Salary received goal prompt (6, was 6 before), Bills (8), Incomes (6), Goals (5, was 5), Entry history (5), Settings (7), Unpaid leave sheet (5). The reason is one note per decision path, so each decision stays traceable. READ (awk count)
- Verify commands: PASS (see Commands run).

## Found, not fixed
- Bills: Type had a "Yearly" option and How often had "Yearly" too. Fixed after the run on Shahid's yes (28 Nov): Yearly is now only in How often, and the Type picker on Bills and onboarding step 4 shows [Rent|EMI|Bill] [Card|Living]. Decision written in PLAN.md section 6. READ
- Samples mix two salaries: most screens use ₹45,000, but the decision examples use ₹30,000 / ₹29,000 (Home leave variant, Payday check-in, Unpaid leave sheet). This follows the task rule on samples. READ (task Context facts)
- Bills keeps Phone ₹399 monthly and adds "Recharge ₹351 every 28 days" as a separate bill, so Home's Phone row stays valid. Possibly confusing as one person's bills. INFERRED
- Save part of side income had no skip. Fixed after the run on Shahid's request (28 Nov, "whats better do that"): step 6 now has [Not now] (saves 0%), with notes on step 6 and Settings. Decision written in PLAN.md section 6. READ
- Salary received goal prompt: one note now also names the Payday check-in as an opener (allowed by Out of scope: "notes may point to the payday check-in only"). READ
- Unpaid leave error text changed from "Enter whole days from 0 to 31." to "Pick days in this cycle only.", because the input is now a calendar. The new text is INFERRED. validation.ts:103 still checks 0 to 31. READ (old note)
- Not updated: docs/PROJECT_STATE.md (allowed but not required by the task).

## Could not verify
- Whether these layouts fit on a real phone: this is a text wireframe only.
