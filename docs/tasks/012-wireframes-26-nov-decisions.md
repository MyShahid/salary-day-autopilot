# 012: Draw Shahid's 26 Nov decisions in the wireframes
Type: small change
Goal: Update docs/design/wireframes.md so Onboarding, Home, Quick add, Bills, Incomes, Settings, Entry history, Next salary plan and the Unpaid leave sheet show the 26 Nov decisions, and add the new screens they need, before high-fi Onboarding starts.

Context facts:
- Why now: PLAN section 9 design step 5 (high-fi Home and Onboarding) needs these drawn first, like task 006 did for the 25 Nov decisions. READ (docs/PLAN.md section 9 "Next design work"; docs/tasks/006-wireframes-apply-decisions.md)
- Writing rules: short English, no em dashes, tag claims READ or INFERRED, never write "consistent with". READ (CLAUDE.md Workflow)
- Wireframe format. READ (docs/tasks/006 Context facts; docs/design/wireframes.md):
  - Each screen is a "## " section with one fenced ```text block, then a "Story:" line, then "Notes:" bullets.
  - Every block line is exactly 36 characters wide, box drawn with `+`, `-`, `|`. Today every block line passes this (awk check, READ).
  - Block height (about 25 lines) and note count (about 4 bullets) are soft guides; go over when the screen needs it and list it in the report.
  - Today: 17 "## " lines (the title is "# ", so 16 screens plus "Open questions"), 16 "Story:" lines, 580 lines. READ (grep -c, wc -l)
  - Header line 5 says amounts are samples in whole rupees, not engine output. Keep it (paise is out of scope here).
- Current wireframe sections. READ (docs/design/wireframes.md):
  - Onboarding step 1 (line 7): salary and payday, "Step 1 of 4". Step 2 (line 36): current balance. Step 3 (line 63): Rent and EMIs; Add EMI form has name, amount, day of month. Step 4 (line 92): Other bills list plus Add bill form (Name, Type picker, Amount, Due day, Due month for Yearly), button "See my plan".
  - Home (line 127): days line, [Salary late?] [Unpaid leave?], goal line, SAFE TO SPEND TODAY, SET ASIDE list with a "Buffer ₹1,000" row, Paid line, WHAT I DID AND WHY, salary line [See plan], [ + Add ].
  - Quick add sheet (line 169): types Expense, Card spend, Extra income, Bill paid, Salary received; "Check before saving" fields; after-save bar.
  - Salary received goal prompt (line 204). Bills (line 237): type groups, form with Type, Amount, Due day, Due month (Yearly); note says every non-yearly type is monthly. Incomes (line 280): [Monthly|Yearly|One-off], Sure to come. Goals (line 322). Next salary plan (line 359): has a "Buffer ₹2,000" row and an unpaid leave cut line. Entry history (line 397). Settings (line 439): "Emergency buffer [ ₹ 2,000 ]", "Spending floor", "Add goal money automatically [Off]", reminders. Delete account (line 478). Salary late sheet (line 513). Unpaid leave sheet (line 545): one "Days of unpaid leave [ 2 ]" field.
  - Open questions (line 573): first bullet asks payday on Sunday or holiday, before or after. Fourth bullet asks whether onboarding should ask for goals.
- Engine facts. READ:
  - Unpaid leave cut = min(salary, round(salary x days / 30)) (`src/lib/engine/plan.ts:141`). ₹30,000 with 1 day = ₹1,000 cut.
  - Pay day on a weekend or holiday moves to the next working day; day 30 in February uses the last day (`src/lib/engine/dates.ts:91-100`).
  - Logged income events are counted in the cycle; non-monthly incomes are not planned (`plan.ts:301-325`, `plan.ts:304`).
  - A salary_received amount lower than usual is counted with "₹X less than your usual" (`plan.ts:295`). A higher amount is not checked.
  - Buffer default ₹2,000, spending floor ₹3,000 (`src/lib/engine/validate.ts:8-9`).
  - DB enums today: BillFrequency (monthly, yearly), IncomeFrequency (monthly, yearly, oneoff) (docs/reports/000-survey.md section 4). New values are later dev work.
- 26 Nov decisions to draw. All READ from docs/PLAN.md section 6 "26 Nov decisions" (Shahid in chat, 26 Nov) unless tagged:
  1. Onboarding EMI already running: ask only amount, day of month, EMIs left (or "Last EMI month", app counts). Confirm line "Ends 3 Dec 2027. 13 EMIs left." Do not ask "last EMI paid"; ask "Paid this month?" only when the due day has passed and it is unclear. Start date and total tenure optional, only for a "10 of 23 paid" progress line. No total loan amount. EMIs left can be skipped and added later in Bills.
  2. Onboarding bill chips: Mobile recharge, Electricity, Water, WiFi / AirFiber, Gas cylinder, DTH, OTT. Tap one, enter amount (and day if known). Electricity and water vary each month (`isVariable` exists in the schema). Mobile recharge picks "Every 28 days".
  3. Bill frequency: Monthly / Every 28 days / Every 56 days / Every 84 days / Yearly. For day-based ones ask "When does it run out?" (Airtel / Jio app shows "Valid till"), with [Don't know] = keep the money this cycle. Confirm line "Next recharge 24 Dec. ₹351 every 28 days." The app learns the date from the logged Bill paid. Reminder one day before: "Recharge due tomorrow, ₹351". Once a year two 28-day recharges fall in one cycle; the engine keeps money for both.
  4. Fill in later: any bill detail not known in setup (date, EMIs left) can be skipped and added later from Bills, or learned from the logged payment.
  5. Emergency money (the buffer, renamed everywhere on screen): setup asks "How much do you want to keep for emergencies?" [₹1,000] [₹2,000] [₹5,000] [Custom], nothing preselected, Custom takes any amount including ₹0. Line: "Kept safe for surprises, like a doctor visit or a repair." Changeable in Settings.
  6. Side income: setup asks "Do you earn anything besides salary?" [No] [Yes, fixed amount] [Yes, it changes]. Fixed = amount and day (Incomes form). Changes = name only, e.g. "Rapido". New Incomes type "Irregular", counted only when logged.
  7. Save part of side income (only if "Yes, it changes"): 5 / 10 / 15 / 20 % or Custom (1 to 100 %), each showing the rupee amount; setup examples use ₹1,000 earned (₹50, ₹100, ₹150, ₹200), Settings uses real side income. Goal: "We suggest adding it to Trip to Goa (nearest deadline). [Yes] [Pick another goal]". Then "You chose to save 10% of side income to Trip to Goa." Round down (15% of ₹350 = ₹52). When the goal is full, the rest goes to spending. Each log: "Saved ₹800 from Rapido. ₹80 went to Trip to Goa." [Undo]. Engine work later.
  8. Quick add: one-tap chips for the user's side incomes, e.g. [+ Rapido] [+ Freelance]. Money given to family is a normal Expense with a note (e.g. "to Dad").
  9. Home side-income line: "Side income this cycle: ₹6,400 (Rapido ₹4,800, Freelance ₹1,600)". Decision line: "Counted ₹800 from Rapido that you received today."
  10. Unpaid leave: [Unpaid leave?] on Home opens the Unpaid leave sheet with a small calendar to tap dates. Each day is marked Unpaid or Not sure. No new tab. Not sure is planned as unpaid. History lists leave days. The engine uses the count.
  11. Expected salary on Home, next to the days line, only when there is leave: "4 days to salary (30 Nov). Expected ₹29,000, 1 day unpaid leave." With Not sure days: "Expected ₹29,000 to ₹30,000 (1 sick day, not sure if paid)". Tapping the line opens the leave calendar.
  12. Payday check-in: on payday a notification and a Home card: "Payday today. Did your salary come?" [Yes, ₹29,000] [Different amount] [Not yet]. ₹29,000 = engine expected amount after leave cut. Different amount opens the Salary received form with the amount to edit. Not yet offers [Salary late?]. After Yes or Different amount, the existing Salary received goal prompt follows. If the full salary came despite Not sure days, the extra goes to spending money.
  13. Salary received form (Quick add) pre-fills the expected salary; the user edits it.
  14. Payday on a weekend or holiday: plan for after (today's engine). When the logged salary date is earlier, ask once: "Salary came on Friday. Does it always come before the weekend?" [Yes] [No]. Settings keeps the rule (Before / After).
  15. Salaried people only. No gig worker screens.
  16. Leftover money (PLAN section 6 "Leftover money (added 26 Nov 2026)", READ). Today the engine already rolls unspent money forward: safe today = spending left ÷ days left (`plan.ts:607-608`). The user chooses where leftovers go:
     - Salary day summary (build first): "This cycle you had ₹X left". [Save all] [Save part] (5 / 10 / 15 / 20 / Custom %) [Add to next cycle's spending].
     - Next-morning card (build second): "Yesterday you spent ₹X less than planned". [Keep it] (default, spread over days left) [Move to savings]. Shown only above a minimum (e.g. ₹100). Ignoring it = Keep it.
     - Setting: Leftovers [Ask me | Always keep | Always save].
     - Engine: one new event (e.g. `moved_to_savings`) used by both, with tests first and working undo. ₹X always comes from the engine. Built together with goal savings (ask first, auto opt-in).
     - Where it fits (INFERRED): the Salary day summary shows on payday after the Payday check-in and before the Salary received goal prompt; Save money goes to the goal with the nearest deadline, same suggestion line as decision 7. The Next-morning card sits on Home under the days line.
- Shahid approved 28 Nov (with this task): onboarding gets an optional goal step with [Skip], because the side-income save % suggests a goal.
- Proposed onboarding order (INFERRED): step 1 Salary and payday, step 2 Balance, step 3 Rent and EMIs, step 4 Other bills (chips), step 5 Emergency money and goal, step 6 Side income (save % only if a goal exists), then "See my plan". "Step N of 6" on every step.
- Fake sample values: use the existing wireframe samples (₹45,000 salary, Trip to Goa) except where a decision gives its own example (₹29,000, ₹351, Rapido). INFERRED

Files likely touched:
- docs/design/wireframes.md
- docs/PLAN.md (section 6 only: the line "26 Nov decisions (not yet in wireframes; ...)" and the "Leftover money" line both say they are drawn in task 012)
- docs/reports/012-wireframes-26-nov-decisions.md (new)

Done means:
- Onboarding: 6 steps, "Step N of 6". Step 3 EMI form has amount, day, EMIs left (optional) and the confirm line; notes cover "Paid this month?", optional start date / tenure, skip and add later. Step 4 has the bill chips and the frequency picker with "When does it run out?" and [Don't know]. New step 5 (Emergency money, 4 choices none preselected, plus optional goal with [Skip]) and new step 6 (side income question and save % with rupee examples and the goal suggestion line).
- Home: "Emergency money" row instead of "Buffer"; expected-salary line next to the days line (both texts from decision 11, tappable); side-income line and its decision line; notes point to the payday check-in.
- New section "Payday check-in" (Home card) with the 3 buttons and notes for each path.
- New section "Salary day summary" (leftover choice with Save all / Save part with % and rupee amounts / Add to next cycle) and new section "Next-morning card" (Keep it / Move to savings, minimum ₹100, ignore = keep). Notes say where each shows and that ₹X is engine output.
- Quick add: side-income chips; after-save bar example with the save % line; Salary received pre-fills the expected amount; note on money to family.
- Bills: frequency picker (5 choices), "When does it run out?" with [Don't know], EMIs left for EMI type, confirm lines; the note "every other type is monthly" replaced; notes on learning from Bill paid, the reminder and the two-recharges case.
- Incomes: "Irregular" type (name only, counted only when logged).
- Settings: "Emergency money" instead of "Emergency buffer"; side-income save % and goal; payday rule [Before|After]; Leftovers [Ask me|Always keep|Always save]. Default note updated (engine default ₹2,000 today, user picks in setup).
- Next salary plan: "Emergency money" row instead of "Buffer".
- Entry history: a leave day row example.
- Unpaid leave sheet: calendar to tap dates, Unpaid / Not sure per day, the range line, the hint for Not sure.
- Open questions: payday bullet and goals-in-onboarding bullet replaced by one line each pointing to this task. Other bullets unchanged.
- PLAN.md: only those two lines in section 6 changed.
- Every block line exactly 36 characters. Blocks over 25 lines or notes over 4 bullets listed in the report with the reason.
- Verify with:
  - `grep -c "^## " docs/design/wireframes.md` prints 22 and `grep -c "^Story:" docs/design/wireframes.md` prints 21 (5 new screens: Onboarding step 5, Onboarding step 6, Payday check-in, Salary day summary, Next-morning card).
  - `awk '/^```text/{f=1;next}/^```/{f=0}f && length($0)!=36' docs/design/wireframes.md` prints nothing.
  - `grep -n "Buffer\|Emergency buffer\|of 4" docs/design/wireframes.md` prints nothing.
  - `grep -n "—" docs/design/wireframes.md docs/PLAN.md docs/reports/012-wireframes-26-nov-decisions.md` prints nothing.
  - `git status --short` shows only wireframes.md, PLAN.md, the report, this task file, docs/tasks/013-tab-bar-settings-real-data.md and PROJECT_STATE.md.

Out of scope:
- Paise: display rules, decimal input, style-basics.md "Money numbers" (own task later).
- Any code, engine, DB, migration or apps/mobile change. Task 013 (tab bar) is separate.
- style-basics.md, design-research.md, user-stories.md, CLAUDE.md, other PLAN.md lines.
- Salary late sheet, Goals, Delete account, Salary received goal prompt blocks (notes may point to the payday check-in only).

Safety notes: docs only. No DB, no migration, no engine, no secrets. Engine items (EMIs left, 28-day bills, Irregular income, save %, Not sure leave, higher salary) need their own test-first tasks later.

Status: accepted
