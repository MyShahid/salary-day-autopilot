# 007: Close the last wireframe gaps (Onboarding step 4 type, Home goal line, Salary received goal prompt)
Type: small change
Goal: Make Onboarding step 4 use the same bill Type picker as the Bills screen, and draw the goal "Saved now" prompt and the Home "Added ₹X" line that today exist only as Goals notes, so design step 3 (low-fi wireframes) is complete.

Context facts:
- File: docs/design/wireframes.md. Sections today (16 `## ` headings, 15 `Story:` lines): Onboarding step 1-4, Home, Quick add sheet, Bills, Incomes, Goals, Next salary plan, Entry history, Settings, Delete account, Salary late sheet, Unpaid leave sheet, Open questions. (READ, grep)
- Wireframe format: fenced `text` blocks, box drawn with `+---+` and `|`, every line in a fenced block exactly 36 characters wide (audit 006 checked this with a char-aware awk). Each section has a block, a `Story:` line, then `Notes:` bullets. Claims tagged READ (with source) or INFERRED. Header says: "INFERRED (design judgment) unless tagged READ". (READ, wireframes.md lines 1-5, docs/audits/006.md)
- Onboarding step 4 ("Other bills", wireframes.md about lines 92-121) today has an Add bill form with `| Due    [ 15 ]  [Monthly|Yearly]  |` and no Type picker. Its first note says Yearly also asks the due month (Bill.dueMonth). (READ)
- Bills screen form (after task 006 and its quick fixes) has: `Name`, a Type picker drawn on two lines `| Type    [Rent|EMI|Bill]          |` and `|         [Card|Yearly|Living]     |`, then `| Guessed from the name. Change it |` / `| if it is wrong.                  |`, `Amount`, `Due day`, `| Due month [ March v ] (Yearly)   |`. No Monthly or Yearly toggle. Note: "Type Yearly shows Due month and saves the bill as yearly; every other type is monthly, so there is no separate Monthly or Yearly toggle." (READ, wireframes.md Bills section)
- Shahid decision 1 (25 Nov, READ, Bills notes): Type picker; the name guess only pre-fills it; saved type wins over the name, so a rename never changes priority. Needs an additive `kind` column on Bill (later dev task). Order rent, EMI, bill, card, yearly, living.
- Onboarding step 3 already covers Rent and EMIs, saved with their kind set. (READ, wireframes.md Onboarding step 3 notes) So step 4 is for other bills; its Type picker still shows all 6 types so the form matches Bills. Default pre-fill is from the name guess, else Bill. INFERRED
- Decision 3, goal "Saved now" (Claude's default, 25 Nov, READ, docs/tasks/006 context and wireframes.md Goals notes):
  - On logging Salary received, prompt: "Last cycle we kept ₹X for <goal>. Did you save it? [Yes, add ₹X] [No]" plus tick "Always add goal money automatically".
  - With the tick (or the Settings switch "Add goal money automatically", default Off), ₹X is added each salary day and Home shows "Added ₹X to <goal>. [Not saved? Undo]".
  - ₹X is engine output (goal bucket left). Undo of Salary received also removes what was added to goals.
- Quick add sheet today draws, after save, a bottom bar: `Saved ₹450 expense.     [Undo]` and `Safe to spend today: ₹190`. (READ, wireframes.md Quick add sheet)
- Home block today has no goal "Added" line. (READ, audit 006 finding 4)
- Audit 006 IGNOREd findings 3 and 4 only because they were out of scope for 006. (READ, docs/audits/006.md)

Files likely touched:
- docs/design/wireframes.md
- docs/reports/007-wireframes-close-gaps.md (new)

Done means:
- Onboarding step 4 Add bill form: `[Monthly|Yearly]` removed; Type picker drawn with the same two lines as Bills, plus Due month shown for Yearly. Its notes say Type pre-fills from the name guess (same rule as Bills) and that Yearly shows Due month.
- New section `## Salary received goal prompt` placed right after `## Quick add sheet`: a sheet block with the prompt text, [Yes, add ₹X], [No] and the "Always add goal money automatically" tick, using sample amounts. A `Story:` line and Notes (empty state: no goal money kept last cycle means no prompt; offline: no prompt, Add is already disabled; ₹X is engine output; several goals = one row each). Tag decision 3 as READ.
- Home block gets one line for "Added ₹X to <goal>. [Not saved? Undo]" (wrapped to fit 36 chars), plus one Home note that it shows only on salary day with auto-add on. Tag READ (decision 3).
- Every line in every fenced block is exactly 36 characters wide. No em dashes. Existing sections other than Onboarding step 4, Home and the new section are unchanged.
- Report at docs/reports/007-wireframes-close-gaps.md: what changed, block heights, and "Found, not fixed".
- Verify with: `grep -c "^## " docs/design/wireframes.md` prints 17, `grep -c "^Story:" docs/design/wireframes.md` prints 16, `grep -n "Monthly|Yearly" docs/design/wireframes.md` prints nothing, `grep -n "—" docs/design/wireframes.md docs/reports/007-wireframes-close-gaps.md` prints nothing, a char-aware awk check that every fenced block line is 36 characters, and `git diff --stat` shows only wireframes.md (plus PROJECT_STATE.md "Next step" from /next) and the new report.

Out of scope:
- The 5 open questions in the Open questions section (Shahid answers those).
- Any code, engine, migration or keyword list in code.
- Style basics, colour, fonts (design step 4).
- PLAN.md changes.

Safety notes: docs only. No DB, no migrations, no engine change, no secrets.

Status: accepted
