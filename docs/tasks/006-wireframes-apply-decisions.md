# 006: Apply Shahid's 25 Nov decisions to the wireframes and PLAN v1 scope
Type: small change
Goal: Update the Bills, Incomes, Goals, Entry history, Delete account, Settings and Quick add wireframes, the Open questions list, and PLAN.md v1 scope to match Shahid's 5 answers from 25 Nov.

Context facts:
- Source: audit 005 finding 2, decision NEW TASK. Shahid answered all 5 part-2 open questions in chat on 25 Nov, after /do 005. (docs/audits/005.md, READ; Shahid's recorded decisions, READ)
- Writing rules: short English, no em dashes, tag claims READ or INFERRED. (CLAUDE.md Workflow, READ)
- Wireframe format (docs/tasks/005-wireframes-part-2.md Format, READ): each section has one fenced text block, every block line exactly 36 characters wide (phone width, fixed), then a "Story:" line, then "Notes:". Block height and note count are soft guides (about 25 lines, about 4 bullets): go over when the screen needs it, for example a scrolling Settings screen (Shahid, 25 Nov). No whole-file line cap (the 520 cap in task 005 was a one-off, Shahid dropped it 25 Nov). File now has 16 "## " sections, 15 "Story:" lines, 520 lines. (wc and grep, READ)
- Current wireframe state (docs/design/wireframes.md, READ):
  - Bills (line 195): grouped "RENT AND EMIS" and "OTHER BILLS"; form has Name, Amount, Due day, [Monthly|Yearly], Due month (Yearly). No type field. Block is 24 lines.
  - Incomes (line 231): form has [Monthly|Yearly|One-off] and "Sure to come? [Yes|No]". Note says Yearly and One-off are "Counted when you log it as Extra income", engine plans only monthly incomes.
  - Goals (line 267): form has "Saved now [ ₹ 8,000 ]".
  - Entry history (line 341): one list for this cycle, ends with "[ Show older entries ]".
  - Settings (line 379): block is 25 lines. Has APP group with dark mode and 3 reminder switches.
  - Delete account (line 416): "Type DELETE to confirm" box; note "button stays disabled until DELETE is typed".
  - Quick add sheet (line 161, part 1): types Expense, Card spend, Extra income, Bill paid, Salary received; "(Bill paid shows: Bill [ v ])".
  - Open questions (line 509): 10 bullets. The last 5 (lines 516-520) are the ones now answered.
- Decision 1, bill type (Shahid, 25 Nov, READ):
  - Bills form gets a Type picker: Rent / EMI / Bill / Card / Yearly / Living. The name guess only pre-fills it ("home loan" selects EMI); user can change it.
  - Saved type overrides the name guess, so a rename never changes priority. Needs an additive `kind` column on Bill (later dev task, not this one).
  - Drag to reorder inside a type, using the existing Bill.priority column. No reorder across types: type order rent, EMI, bill, card, yearly, living stays as a safety rule.
  - Bills screen shows "If money is short, we pay in this order".
  - Better keywords for the guess: PG, maintenance, home loan, gold loan, Bajaj, credit card names, school fees. NOT "kiraya".
  - Engine logic unchanged. Keyword guess goes in shared UI code, not engine inferKind.
- Decision 2, yearly and one-off incomes, planned in v1 (Shahid, 25 Nov, READ):
  - Yearly asks a month; One-off asks a date. Engine plans them in that cycle.
  - "Sure to come?" defaults to No for both: shown as expected, not counted. Yes counts it in that cycle.
  - User can also log it via + Add when it arrives.
  - Quick add "Extra income" lets the user pick the income from a list, to avoid counting it twice. Engine matches income events by note text. (src/lib/engine/plan.ts:303, READ)
  - Today the engine skips non-monthly incomes (src/lib/engine/plan.ts:304, READ). Later dev work: additive migration (2 optional Income columns) and an engine change with a failing test first. Not this task.
  - PLAN.md section 6 v1 list must include this.
- Decision 3, goal "Saved now" (Claude's default, Shahid left it to Claude, 25 Nov, READ):
  - On logging Salary received, prompt: "Last cycle we kept ₹X for <goal>. Did you save it? [Yes, add ₹X] [No]" plus tick "Always add goal money automatically".
  - Tick means auto-add from then on, with Home note "Added ₹X to <goal>. [Not saved? Undo]".
  - Settings switch "Add goal money automatically: On/Off", default Off.
  - ₹X comes from the engine (goal bucket left). Undo of Salary received must also remove what was added to goals.
- Decision 4, delete confirm (Shahid, 25 Nov, READ): second tap. Popup "Delete everything? This cannot be undone. [Cancel] [Delete]". Replaces the typed DELETE box.
- Decision 5, entry history (Shahid, 25 Nov, READ): this cycle open at top; older cycles below as closed headings, for example "Oct cycle, 1 Oct to 31 Oct, 42 entries". Each loads its entries only when tapped. Replaces "Show older entries".
- PLAN.md section 6 v1 has the line "- Bills, incomes and goals screens". (docs/PLAN.md section 6, READ)

Files likely touched:
- docs/design/wireframes.md
- docs/PLAN.md (section 6 only)
- docs/reports/006-wireframes-apply-decisions.md (new)

Done means:
- Bills: form has a Type picker with the 6 types; screen shows the "If money is short, we pay in this order" line; a note says drag to reorder inside a type only, and the name guess only pre-fills the type.
- Incomes: Yearly shows a month field, One-off shows a date field; "Sure to come?" default No noted; the "Counted when you log it as Extra income" note is replaced with the planned-in-v1 behaviour, tagged as needing the later engine change.
- Goals: notes describe the Salary received prompt, the auto-add tick and its Home undo note.
- Settings: has "Add goal money automatically [Off]" switch; block may go past 25 lines if needed.
- Quick add: Extra income shows an income picker (like the Bill paid line).
- Delete account: typed DELETE box replaced by the second-tap popup; notes updated.
- Entry history: "Show older entries" replaced by closed older-cycle headings.
- Open questions: the 5 answered bullets removed or replaced by one line pointing to this task. The first 5 bullets unchanged.
- PLAN.md section 6 v1 says yearly and one-off incomes are planned. No other PLAN.md change.
- Every block line still exactly 36 characters. Any block over 25 lines or notes over 4 bullets is listed in the report with the reason.
- Verify with: `grep -c "^## " docs/design/wireframes.md` prints 16, `grep -c "^Story:" docs/design/wireframes.md` prints 15, `grep -n "—" docs/design/wireframes.md docs/PLAN.md docs/reports/006-wireframes-apply-decisions.md` prints nothing, `grep -n "DELETE\|Show older" docs/design/wireframes.md` prints nothing, and `git diff --stat` shows only wireframes.md and PLAN.md changed by /do (PROJECT_STATE.md "Next step" is from /next), plus the new report.

Out of scope:
- Migration for Bill.kind or Income month/date columns.
- Any engine or code change (inferKind, plan.ts:304, keyword list in code).
- Home, Onboarding, Next salary plan, Late and Unpaid leave sheets wireframes.
- Other PLAN.md sections.

Safety notes: docs only. No DB, no migration, no engine, no secrets. Engine changes from decisions 2 and 3 need their own test-first tasks later.

Status: accepted
