# Report 006: Apply Shahid's 25 Nov decisions to the wireframes and PLAN v1 scope

## Summary
Applied all 5 decisions to the Bills, Incomes, Goals, Settings, Quick add, Delete account and Entry history wireframes. READ
Replaced the 5 answered open questions with one pointer line. PLAN section 6 now says yearly and one-off incomes are planned. READ
All checks in "Done means" pass. No code, engine or DB touched. READ

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- Uncommitted before the run: docs/PROJECT_STATE.md ("Next step" set to task 006) and the untracked task file 006. Both come from /next for this task, so the run went ahead. READ (git diff)
- `git fetch origin` ran. origin/main top is 3bf7e44. READ
- Last commit touching wireframes.md and PLAN.md: 7b5e5b5 (task 005). READ

## Files changed
- docs/design/wireframes.md: Bills, Incomes, Goals, Entry history, Settings, Delete account, Quick add and Open questions updated. READ
- docs/PLAN.md: section 6 line "Bills, incomes and goals screens" gets the yearly and one-off incomes clause. READ
- docs/reports/006-wireframes-apply-decisions.md: new, this report. READ

## Commands run
- `git status`, `git fetch origin`, `git log origin/main --oneline -30`, `git log --oneline -10 -- docs/design/wireframes.md docs/PLAN.md`: see Step 0. READ
- node width check over every ```text block: `bad 0`, file now 541 lines. READ
- `grep -c "^## " docs/design/wireframes.md`: 16. READ
- `grep -c "^Story:" docs/design/wireframes.md`: 15. READ
- The em dash grep from "Done means" over wireframes.md, PLAN.md and this report: no output. The command is not quoted here, because quoting its em dash would make the grep match this file. READ
- `grep -n "DELETE\|Show older" docs/design/wireframes.md`: no output. READ
- `git diff --stat`: PLAN.md 2 +-, PROJECT_STATE.md 2 +- (from /next), wireframes.md 74 lines changed. Report is untracked, so not in diff --stat. READ

## Done means
- Bills: PASS. Type picker [Rent|EMI|Bill] [Card|Yearly|Living] in the form; "If money is short, we pay in this order" at top; notes say drag only inside a type and the name guess only pre-fills. List is now grouped RENT, EMI, BILL, YEARLY. READ
- Incomes: PASS. Month field (Yearly) and Date field (One-off) added; default No noted; old "Counted when you log it as Extra income" note replaced, with a separate note that it needs the later migration and engine change. READ
- Goals: PASS. Notes describe the Salary received prompt, the "Always add goal money automatically" tick and the Home "[Not saved? Undo]" note. READ
- Settings: PASS. "Add goal money automatically [Off]" under PLAN RULES, on 2 lines (one line would pass 36 chars). READ
- Quick add: PASS. "(Extra income: Income [ v ])" under the Bill paid line, plus a note. READ
- Delete account: PASS. Typed box removed; popup "Delete everything? This cannot be undone. [Cancel] [Delete]" drawn; notes updated. READ
- Entry history: PASS. "Show older entries" replaced by OLDER CYCLES with Oct and Sep closed headings; note says each loads only when tapped. READ
- Open questions: PASS. First 5 bullets unchanged; last 5 replaced by one line pointing to task 006. READ
- PLAN.md: PASS. Only section 6 line 80 changed. READ (git diff)
- 36 chars: PASS, 0 bad lines. Over the soft guides (counts include the 2 border lines): READ (node check)
  - Bills block 30 lines: type group headings, the order line and the 2-line Type picker. 5 notes: type guess and order rules need their own bullets.
  - Incomes block 28 lines: yearly sample row and the Month and Date fields. 5 notes: planned behaviour, later dev work and the no-double-count note.
  - Entry history block 29 lines: older cycle headings.
  - Settings block 26 lines: the new switch takes 2 lines.
  - Goals 5 notes: prompt and auto-add each need a bullet.
- Verify commands: PASS, see Commands run. READ

## Found, not fixed
- Bills form keeps [Monthly|Yearly] next to the new Yearly type. They overlap: a "Yearly" type with "Monthly" frequency makes no sense. Shahid to decide whether the Yearly type replaces the toggle. INFERRED
- Onboarding step 4 still has [Monthly|Yearly] and no Type picker (out of scope). Step 3 already saves kind for rent and EMI. READ
- Home wireframe has no "Added ₹X to <goal>. [Not saved? Undo]" line drawn; it is only in the Goals notes (Home out of scope). READ
- Entry history note on deleting Salary received does not yet say goal money added is also removed (decision 3 says Undo removes it). INFERRED
- The Salary received goal prompt is described in notes only, not drawn as its own sheet. INFERRED

## Could not verify
- Whether `Intl`, Clerk or engine changes affect these screens: not checked, docs only task. INFERRED
- Exact keyword to type mapping (for example PG to Rent, maintenance to Rent or Bill): not given in the decision, so only the keyword list is written. READ (task file decision 1)
