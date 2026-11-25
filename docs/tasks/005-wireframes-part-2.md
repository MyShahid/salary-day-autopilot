# 005: Low-fi wireframes part 2: Bills, Incomes, Goals, Next salary plan, Entry history, Settings, Delete account, Late salary and Unpaid leave sheets
Type: investigation
Goal: Add text (ASCII) low-fi wireframes for the remaining 9 v1 screens to docs/design/wireframes.md, in the same format as part 1.

Context facts:
- Design phase step 3: "Low-fi wireframes: Onboarding (4 steps), Home, Quick add sheet, Bills, Goals, Entry history, Settings, Delete account." (docs/PLAN.md section 9, READ). Part 1 (task 004, accepted) did Onboarding, Home and Quick add. This task does the rest.
- Shahid (chat, 25 Nov, READ): Incomes and Next salary plan get full screens too, though not in the step 3 list. Home's "[See plan]" opens Next salary plan.
- Audit 004 finding 2: the "Salary late?" and "Unpaid leave?" sheets opened from Home are not wireframed; add both to this task. (docs/audits/004.md, READ)
- Home notes in wireframes.md (READ): "Salary late? asks the new expected date. Unpaid leave? asks the number of days. Both re-run the engine and add a decision line."
- Next design steps: style basics (step 4), then high-fi mockups of Home and Onboarding only (step 5). So wireframes show layout and content, not colour or font. (docs/PLAN.md section 9, READ)
- Product: mobile app (Android first, then iOS) for salaried people in India. Shows what is safe to spend until the next salary and explains every decision in plain words. (docs/PROJECT_STATE.md "What it is", READ)
- AI rule: AI never calculates money. Engine does all maths. (CLAUDE.md Code rules, READ)
- Money is whole rupees. No decimals on any amount. (CLAUDE.md Code rules, READ)
- Stories (docs/design/user-stories.md, READ):
  1. Sign up and enter salary, payday, balance, bills, EMIs and rent once.
  2. See one "safe to spend today" number with the reason behind it.
  3. Log a spend or payment in seconds by typing "450 swiggy".
  4. Rent, EMIs, bills and goals set aside before spending.
  5. Plan adjusts when salary comes late or is cut for unpaid leave.
- v1 scope (docs/PLAN.md section 6, READ):
  - Sign up / log in, forgot password, delete account.
  - Bills, incomes and goals screens.
  - Late salary and unpaid leave. Next salary plan.
  - Reminders: bill due, payday, "you are spending fast" (local notifications).
  - Settings: buffer, spending floor, holiday list, dark mode.
  - Works offline for viewing; syncs when online.
- Not in v1: categories, charts, multiple accounts and cards, SMS/UPI paste, receipt scan, monthly review (v1.1); "Can I afford it?" chat, PDF import, Hindi UI, widget (v2). Not doing: auto-reading SMS. (docs/PLAN.md section 6, READ)
- Data fields (prisma/schema.prisma, READ):
  - Bill: name, amount, dueDay, frequency (monthly | yearly), dueMonth (only for yearly bills), priority, isVariable.
  - Income: name, amount, expectedDay, frequency (monthly | yearly | oneoff), isReliable.
  - Goal: name, targetAmount, savedAmount, deadline (date).
  - Event: type (salary_received, card_spend, expense, income_received, bill_paid), amount, note, date.
  - Profile: salaryAmount, payDay, currentBalance, unpaidLeaveDays, nextSalaryDate.
  - Every child table cascades on user delete. (docs/reports/000-survey.md section 4, READ)
- Bill kind (rent, emi, card, yearly, living, bill) is guessed from the name only when kind is unset; renaming can change priority. (CLAUDE.md Gotchas, READ)
- Engine funding order: carry, rent, emi, bill, card, yearly, living, buffer, goal, hold, spending. Goals only get money above the spending floor. Goals sort by deadline. (docs/reports/000-survey.md section 3, READ)
- Unpaid leave: cut = min(salary, round(salary x days / 30)), applied only to the next-salary plan. (docs/reports/000-survey.md section 3 Unpaid leave, READ)
- Next salary plan: engine plans the next cycle from salary day with balance 0, yearly set-asides and goal money counted as already saved, opening balance max(0, carryIn). A negative carry becomes a "carry" bucket funded first. Unpaid leave cut shows here as a gap between expected and actual salary. (docs/reports/000-survey.md section 3 Next salary plan and Late salary, READ)
- Late salary: if the new date is after payday, bills due before it are held from this cycle's spending money (hold bucket). Date capped at the day before the following payday. (docs/reports/000-survey.md section 3 Late salary, READ)
- Logging salary_received clears unpaidLeaveDays and nextSalaryDate; undo does not restore them. (CLAUDE.md Gotchas, READ)
- Defaults: emergency buffer ₹2,000, spending floor ₹3,000 (src/lib/engine/validate.ts:8-9, READ). Engine has a holiday list, DEFAULT_HOLIDAYS (src/lib/engine/dates.ts:11, READ).
- Events link to bills only by note text, no foreign key. (CLAUDE.md Gotchas, READ)
- Delete account: Play and Apple need in-app deletion plus a web page for it. DPDP: easy deletion and consent withdrawal. (docs/PLAN.md sections 12 and 13, READ). Auth is Clerk. (CLAUDE.md Stack, READ)
- Add "budgeting tool, not financial advice" in the app. (docs/PLAN.md section 12, READ)
- Competitor takeaways (docs/design/competitor-review.md, READ): Bills screen lists upcoming bills with due dates and amounts; set aside rent, EMIs and bills before anything is free to spend; spread a yearly cost into a small monthly set-aside (Goals screen).
- Writing rules: short English, no em dashes, tag claims READ or INFERRED. (CLAUDE.md Workflow, READ)
- Shahid approved ASCII text wireframes on 25 Nov. Figma comes later. (Shahid in chat, READ)

Format (edit docs/design/wireframes.md):
- Change line 3 "Part 1 of 2." to "Parts 1 and 2." Leave part 1 screens untouched.
- Add 9 "## " sections after "## Quick add sheet" and before "## Open questions": "Bills", "Incomes", "Goals", "Next salary plan", "Entry history", "Settings", "Delete account", "Salary late sheet", "Unpaid leave sheet".
- Each section: one fenced text block, max 25 lines, every block line exactly 36 characters wide (same as part 1), then a "Story:" line, then "Notes:" with max 4 bullets (empty state, error, offline, undo where relevant).
- Bills: list with amount, due day and frequency; add and edit form with name, amount, due day, Monthly/Yearly, due month when Yearly.
- Incomes: salary at top (from Profile), other incomes list; add and edit form with name, amount, expected day, Monthly/Yearly/One-off, and a reliable yes/no (unreliable income explained as not counted until it arrives only if the engine does so; otherwise tag INFERRED).
- Goals: target, saved so far, deadline, what the plan sets aside this cycle.
- Next salary plan: salary date, expected salary and any unpaid leave cut, the set-asides it will fund in order, any carry from this cycle, safe to spend per day for that cycle, decision lines.
- Entry history: list of events by date with type, amount, note; delete or undo of one entry.
- Settings: name, salary, payday, balance, buffer, spending floor, holiday list, dark mode, reminders on or off, the "not financial advice" line, log out, link to Delete account.
- Delete account: what gets deleted, a typed or second-tap confirm, and that a web page also exists.
- Salary late sheet: new expected date, what happens to bills due before it.
- Unpaid leave sheet: number of days, that it lowers the next salary plan.
- Add up to 5 new bullets under "## Open questions" (max 10 bullets in total).
- Sample amounts in whole rupees. No real user data. No colours, fonts, icons or logos. No v1.1, v2 or Not doing features.
- Whole file max 520 lines.

Files likely touched:
- docs/design/wireframes.md (edit)
- docs/reports/005-wireframes-part-2.md (new)
- docs/tasks/005-wireframes-part-2.md (Status only)

Done means:
- wireframes.md has exactly 16 "## " sections and 15 "Story:" lines.
- Each new section has one fenced block, a "Story:" line and a "Notes:" line.
- Every line inside every fenced block is exactly 36 characters.
- Each screen covers every item listed for it in Format.
- Part 1 sections (Onboarding 1 to 4, Home, Quick add sheet) are unchanged.
- No v1.1, v2 or Not doing feature appears. No amount has decimals.
- Verify with: `grep -c "^## " docs/design/wireframes.md` prints 16, `grep -c "^Story:" docs/design/wireframes.md` prints 15, `wc -l docs/design/wireframes.md` is 520 or less, `grep -n "—" docs/design/wireframes.md docs/reports/005-wireframes-part-2.md` prints nothing, and `git diff docs/design/wireframes.md` shows no removed lines except line 3.

Out of scope:
- Changing part 1 screens, including the open questions already there.
- Colour, font, dark mode look, high-fi mockups, prototypes, store assets.
- Editing PLAN.md, PROJECT_STATE.md, user-stories.md, competitor-review.md, CLAUDE.md or any code.

Safety notes: docs only. No DB, no migrations, no engine change, no secrets. No web access needed.

Status: accepted
