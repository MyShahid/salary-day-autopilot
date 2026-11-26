# Spendura low-fi wireframes

Draft. Shahid approves. Parts 1 and 2.

Text wireframes at phone width. Layout and words only: no colour, font, icon or logo. All amounts are samples in whole rupees, not engine output. INFERRED (design judgment) unless tagged READ.

## Onboarding step 1

```text
+----------------------------------+
| Step 1 of 4                      |
|                                  |
| Your salary                      |
|                                  |
| Take-home salary each month      |
| [ ₹ 45,000                     ] |
|                                  |
| Payday (day of the month)        |
| [ 1 ]                            |
|                                  |
| We plan everything until your    |
| next payday.                     |
|                                  |
|                                  |
| [            Next              ] |
+----------------------------------+
```

Story: 1

Notes:
- Before this step: one Clerk sign up / log in screen (email, Google; Apple when iOS ships). Not wireframed. READ (task Format, PLAN section 6)
- Amount keypad has no decimal key. Error if empty or 0: "Enter your monthly salary in rupees."
- Offline: Next is disabled with "You are offline. Connect to finish setup."

## Onboarding step 2

```text
+----------------------------------+
| Step 2 of 4              [Back]  |
|                                  |
| Money in your bank today         |
|                                  |
| Current balance                  |
| [ ₹ 18,500                     ] |
|                                  |
| Open your bank app and copy the  |
| balance. A rough number is fine. |
| You can change it later.         |
|                                  |
|                                  |
| [            Next              ] |
+----------------------------------+
```

Story: 1

Notes:
- This real balance replaces today's fake 26,000 sample balance. No sample data is shown to the user. READ (PLAN section 3 row 3)
- Error if empty: "Enter your balance. 0 is fine."
- Back keeps what was typed in step 1.

## Onboarding step 3

```text
+----------------------------------+
| Step 3 of 4              [Back]  |
|                                  |
| Rent and EMIs                    |
| Paid first, before any spending. |
|                                  |
| Rent                             |
| [ ₹ 12,000 ]  due on [ 5  ]      |
| ( ) I don't pay rent             |
|                                  |
| EMIs                             |
| Bike loan   ₹4,200   on 10th [x] |
| [ + Add EMI ]                    |
| ( ) I have no EMIs               |
|                                  |
| [            Next              ] |
+----------------------------------+
```

Story: 1, 4

Notes:
- Add EMI opens a small form: name, amount, day of month.
- Rent and EMI are saved with their kind set, so renaming later cannot change priority. READ (CLAUDE.md Gotchas, inferKind)
- Empty state: Next works only when rent has an amount or "I don't pay rent" is ticked. Same for EMIs.

## Onboarding step 4

```text
+----------------------------------+
| Step 4 of 4              [Back]  |
|                                  |
| Other bills                      |
| We keep money aside for these.   |
|                                  |
| Electricity  ₹1,200  15th    [x] |
| Phone        ₹399    20th    [x] |
| Internet     ₹699    7th     [x] |
| [ + Add bill ]                   |
|                                  |
| Add bill form:                   |
| Name    [ Electricity          ] |
| Type    [Rent|EMI|Bill]          |
|         [Card|Yearly|Living]     |
| Amount  [ ₹ 1,200 ]              |
| Due day [ 15 ]                   |
| Due month [ March v ] (Yearly)   |
|                                  |
| [         See my plan          ] |
+----------------------------------+
```

Story: 1, 4

Notes:
- Type: same picker and rule as Bills. The name guess only pre-fills it; the user can change it, and the saved type wins over the name. READ (Shahid decision 1, 25 Nov). With no guess it pre-fills Bill. Rent and EMI stay in the list so the form matches Bills, though step 3 covers them. INFERRED
- Type Yearly shows Due month (Bill.dueMonth) and maps to the engine's yearly bucket; every other type is monthly. READ (survey section 3 funding order, prisma/schema.prisma:66)
- See my plan runs the engine and opens Home. No AI in onboarding.
- Empty state: "No other bills" link skips to Home.
- Error on a bill row: "Add an amount and a due day."

## Home

```text
+----------------------------------+
| 18 days to salary (1 Dec)        |
| [Salary late?] [Unpaid leave?]   |
|                                  |
| Added ₹2,000 to Trip to Goa.     |
| [Not saved? Undo]                |
|                                  |
| SAFE TO SPEND TODAY              |
| ₹640                             |
| ₹11,520 is left after bills and  |
| goals, spread over 18 days.      |
|                                  |
| SET ASIDE, LEFT AFTER BILLS      |
| Electricity  ₹1,200   due 15 Nov |
| Phone        ₹399     due 20 Nov |
| Goal: Trip   ₹2,000              |
| Buffer       ₹1,000              |
| Paid: Rent, EMI, Internet        |
|                                  |
| WHAT I DID AND WHY               |
| - Kept ₹1,200 for electricity,   |
|   due before salary.             |
| - Put ₹2,000 in Trip after bills.|
| [See all]                        |
| Salary on 1 Dec refills set-     |
| asides first.     [See plan]     |
|            [ + Add ]             |
+----------------------------------+
```

Story: 2, 4, 5

Notes:
- Short state: a banner on top, "Short by ₹2,300. Bills come first, so safe to spend is ₹0 until salary." Engine gives the status and warnings. READ (survey section 3)
- Salary late? asks the new expected date. Unpaid leave? asks the number of days. Both re-run the engine and add a decision line. READ (PLAN section 6 late salary and unpaid leave)
- Offline: shows the last plan with "Last updated 9:40 am. Offline." Add is disabled. READ (PLAN section 6, viewing offline)
- Decision lines are engine sentences with no percentages. AI may only reword them. READ (survey section 3, PLAN section 7)
- "Added ₹2,000 to Trip to Goa. [Not saved? Undo]" shows only on salary day with "Add goal money automatically" on; ₹X is engine output (goal bucket left). READ (decision 3, Claude's default, 25 Nov). Undo takes back only that goal money, one line per goal. INFERRED

## Quick add sheet

```text
+----------------------------------+
| Add an entry               [x]   |
| [ 450 swiggy                   ] |
| Try "paid 1200 electricity"      |
|                                  |
| [Expense]      [Card spend]      |
| [Extra income] [Bill paid]       |
| [Salary received]                |
|                                  |
| -- Check before saving --------- |
| Amount  [ ₹ 450            ]     |
| Type    [ Expense         v]     |
| Note    [ swiggy           ]     |
| (Bill paid shows: Bill [ v ])    |
| (Extra income: Income [ v ])     |
|                                  |
| [          Save ₹450           ] |
|                                  |
| -- After save, bottom bar ------ |
| Saved ₹450 expense.     [Undo]   |
| Safe to spend today: ₹190        |
+----------------------------------+
```

Story: 3, 5

Notes:
- Flow: type text, AI fills the check box, user edits or confirms, then Save. Nothing is saved without Save. READ (PLAN sections 1 and 7)
- Tapping a type button skips the AI and opens empty fields for that type. Extra income picks the income from a list, so a planned income is not counted twice. READ (Shahid decision 2, 25 Nov; src/lib/engine/plan.ts:303)
- Error: if AI cannot read the text, fields stay empty with "Could not read that. Fill in the amount and type."
- Undo stays on the bar for a few seconds and reverses the entry. Offline: Save is disabled with "Adding needs a connection."

## Salary received goal prompt

```text
+----------------------------------+
| Salary received            [x]   |
| Saved ₹45,000 salary.            |
|                                  |
| GOAL MONEY FROM LAST CYCLE       |
| Last cycle we kept ₹2,000 for    |
| Trip to Goa. Did you save it?    |
| [Yes, add ₹2,000]         [No]   |
|                                  |
| Last cycle we kept ₹500 for New  |
| phone. Did you save it?          |
| [Yes, add ₹500]           [No]   |
|                                  |
| [ ] Always add goal money        |
|     automatically                |
|                                  |
| [            Done              ] |
+----------------------------------+
```

Story: 4, 5

Notes:
- Opens right after Salary received is saved from Quick add. Prompt text, the Yes and No buttons and the "Always add goal money automatically" tick. READ (decision 3, Claude's default, 25 Nov)
- ₹X is engine output (goal bucket left at the end of last cycle), not AI. READ (decision 3, 25 Nov)
- Several goals: one row each, in deadline order. Yes adds ₹X to that goal's Saved now; No leaves it unchanged. INFERRED
- The tick is the same setting as Settings "Add goal money automatically" (default Off). With it on, there is no prompt: ₹X is added each salary day and Home shows "Added ₹X to <goal>. [Not saved? Undo]". READ (decision 3, 25 Nov)
- Undo of Salary received also removes what was added to goals. READ (decision 3, 25 Nov)
- Empty state: no goal money kept last cycle means no prompt. INFERRED. Offline: no prompt, Save is already disabled. READ (Quick add sheet notes). Error: "Could not add to the goal. Try again." INFERRED

## Bills

```text
+----------------------------------+
| Bills                    [+ Add] |
| If money is short, we pay in     |
| this order. Hold a bill and drag |
| to reorder it inside its type.   |
|                                  |
| RENT                             |
| Rent       ₹12,000  5th  Monthly |
| EMI                              |
| Bike loan  ₹4,200   10th Monthly |
| BILL                             |
| Electricity ₹1,200  15th Monthly |
| Phone       ₹399    20th Monthly |
| Internet    ₹699    7th  Monthly |
| YEARLY                           |
| Insurance   ₹9,600  3 Mar Yearly |
|                                  |
| -- Add or edit bill ------------ |
| Name    [ Electricity          ] |
| Type    [Rent|EMI|Bill]          |
|         [Card|Yearly|Living]     |
| Guessed from the name. Change it |
| if it is wrong.                  |
| Amount  [ ₹ 1,200 ]              |
| Due day [ 15 ]                   |
| Due month [ March v ] (Yearly)   |
|                                  |
| [ Save ]           [Delete bill] |
+----------------------------------+
```

Story: 1, 4

Notes:
- Type: the name guess only pre-fills it ("home loan" selects EMI); the user can change it. The saved type wins over the name, so a rename never changes priority. Needs an additive `kind` column on Bill (later dev task). Guess keywords add PG, maintenance, home loan, gold loan, Bajaj, credit card names, school fees; not "kiraya". The guess lives in shared UI code, not engine inferKind. READ (Shahid decision 1, 25 Nov)
- Order: types are always paid rent, EMI, bill, card, yearly, living (safety rule). Drag reorders only inside a type, saved in the existing Bill.priority column. No drag across types. READ (Shahid decision 1, 25 Nov)
- Empty state: "No bills yet. Add rent, EMIs and bills so we keep money for them." and [+ Add]. Error: "Add an amount and a due day from 1 to 31." Yearly with no month: "Pick the month it is due." Type Yearly shows Due month and saves the bill as yearly; every other type is monthly, so there is no separate Monthly or Yearly toggle. INFERRED
- Offline: list shows, Add, Save and Delete are disabled. READ (PLAN section 6, viewing offline)
- Delete asks "Delete Electricity? Past entries stay." Entries link to bills only by note text. READ (CLAUDE.md Gotchas)

## Incomes

```text
+----------------------------------+
| Incomes                  [+ Add] |
|                                  |
| SALARY                           |
| Take-home  ₹45,000  on 1st       |
| Change it in Settings.           |
|                                  |
| OTHER INCOME                     |
| Freelance  ₹5,000   12th Monthly |
|   Sure to come: counted in plan. |
| Roommate   ₹3,000   15th Monthly |
|   Not sure: not counted until it |
|   arrives.                       |
| Bonus      ₹20,000  Mar  Yearly  |
|   Not sure: shown as expected,   |
|   not counted.                   |
|                                  |
| -- Add or edit income ---------- |
| Name    [ Roommate share       ] |
| Amount  [ ₹ 3,000 ]              |
| [Monthly|Yearly|One-off]         |
| Expected day [ 15 ]              |
| Month [ March v ]     (Yearly)   |
| Date  [ 20 Dec 2026 ] (One-off)  |
| Sure to come?  [Yes|No]          |
|                                  |
| [ Save ]         [Delete income] |
+----------------------------------+
```

Story: 1, 2

Notes:
- Not sure means not counted until it arrives: engine skips unreliable incomes with that sentence. READ (src/lib/engine/plan.ts:306-318)
- Yearly asks a month and One-off asks a date; each is planned in the cycle it falls in. "Sure to come?" defaults to No for both: shown as expected, not counted. Yes counts it in that cycle. READ (Shahid decision 2, 25 Nov)
- Needs later dev work: today the engine skips non-monthly incomes (READ, src/lib/engine/plan.ts:304). Planning them needs 2 optional Income columns (additive migration) and an engine change with a failing test first. Not built yet.
- When it arrives, the user can also log it via + Add as Extra income and pick this income, so it is not counted twice. READ (src/lib/engine/plan.ts:303, note match)
- Empty state: "Only your salary so far." and [+ Add]. Error: "Add an amount and an expected day." Offline: list shows, Add, Save and Delete are disabled.

## Goals

```text
+----------------------------------+
| Goals                    [+ Add] |
| Goals get money only after bills |
| and your spending floor.         |
|                                  |
| Trip to Goa                      |
| ₹8,000 of ₹20,000 saved          |
| By 15 Mar 2027                   |
| This cycle: ₹2,000 set aside     |
|                                  |
| New phone                        |
| ₹1,500 of ₹15,000 saved          |
| By 30 Jun 2027                   |
| This cycle: ₹0. Not enough above |
| your spending floor.             |
|                                  |
| -- Add or edit goal ------------ |
| Name      [ Trip to Goa        ] |
| Target    [ ₹ 20,000 ]           |
| Saved now [ ₹ 8,000 ]            |
| Deadline  [ 15 Mar 2027 ]        |
| [ Save ]           [Delete goal] |
+----------------------------------+
```

Story: 4

Notes:
- Goals are listed by deadline, earliest first, the order the engine funds them. "This cycle" lines are engine output. READ (survey section 3)
- A yearly cost (for example a festival) can be a goal with a deadline, so it gets a small set-aside each cycle. READ (competitor-review takeaway)
- Empty state: "No goals yet. Add one to save a little each cycle." Error: "Target must be more than saved now." Offline: list shows, Add, Save and Delete are disabled.
- Saved now: on logging Salary received, a prompt asks "Last cycle we kept ₹X for Trip to Goa. Did you save it? [Yes, add ₹X] [No]" with a tick "Always add goal money automatically". ₹X is engine output (goal bucket left). READ (decision 3, Claude's default, 25 Nov)
- With the tick (or the Settings switch, default Off), ₹X is added each salary day and Home shows "Added ₹X to Trip to Goa. [Not saved? Undo]". Undo of Salary received also removes what was added to goals. Needs later dev work. READ (decision 3, 25 Nov)

## Next salary plan

```text
+----------------------------------+
| Next salary: 1 Dec       [Back]  |
| Expected salary         ₹45,000  |
| Unpaid leave, 2 days    -₹3,000  |
| Salary to plan with     ₹42,000  |
|                                  |
| SET ASIDE FIRST, IN THIS ORDER   |
| Carry: short this cycle    ₹800  |
| Rent                    ₹12,000  |
| EMI: Bike loan           ₹4,200  |
| Bills                    ₹2,298  |
| Yearly: Insurance          ₹800  |
| Buffer                   ₹2,000  |
| Goal: Trip               ₹2,000  |
|                                  |
| SAFE TO SPEND PER DAY            |
| ₹577                             |
| ₹17,902 left over 31 days.       |
|                                  |
| WHY                              |
| - Cut ₹3,000 for 2 days of       |
|   unpaid leave.                  |
| - Kept ₹800 first to cover this  |
|   cycle's shortfall.             |
+----------------------------------+
```

Story: 5, 4

Notes:
- Opened from Home [See plan]. All numbers and WHY lines come from the engine, which plans from salary day with balance 0. READ (survey section 3 Next salary plan)
- A negative carry is the first set-aside, as drawn. A positive carry shows as "Left from this cycle +₹1,500" under the salary lines. READ (survey section 3)
- No unpaid leave: the cut line is hidden. Unpaid leave cut = min(salary, round(salary x days / 30)). READ (survey section 3 Unpaid leave)
- Offline: shows the last plan with "Last updated 9:40 am. Offline."

## Entry history

```text
+----------------------------------+
| Entry history           [Back]   |
| This cycle: 1 Nov to 30 Nov      |
|                                  |
| TODAY, 13 NOV                    |
| Expense      ₹450   swiggy   [x] |
| Card spend   ₹1,299 amazon   [x] |
|                                  |
| 12 NOV                           |
| Bill paid ₹1,200 Electricity [x] |
| Extra income ₹3,000 roommate [x] |
|                                  |
| 1 NOV                            |
| Salary rcvd  ₹45,000         [x] |
|                                  |
| OLDER CYCLES                     |
| > Oct cycle, 1 Oct to 31 Oct,    |
|   42 entries                     |
| > Sep cycle, 1 Sep to 30 Sep,    |
|   38 entries                     |
|                                  |
| -- Tap [x] --------------------- |
| Delete ₹450 expense?             |
| [Cancel]               [Delete]  |
|                                  |
| -- After delete, bottom bar ---- |
| Deleted ₹450 expense.    [Undo]  |
| Safe to spend today: ₹665        |
+----------------------------------+
```

Story: 3, 2

Notes:
- Types shown in plain words: Expense, Card spend, Extra income, Bill paid, Salary received. READ (prisma Event.type)
- Deleting Salary received warns: "Your unpaid leave days and late salary date will not come back." READ (CLAUDE.md Gotchas). It also removes any goal money added that salary day. READ (decision 3, 25 Nov)
- Empty state: "No entries this cycle. Tap + Add on Home." Error on delete: "Could not delete. Try again." Offline: list shows, [x] is disabled.
- This cycle is open at the top. Older cycles are closed headings; each loads its entries only when tapped. READ (Shahid decision 5, 25 Nov)

## Settings

```text
+----------------------------------+
| Settings                         |
| YOU                              |
| Name               [ Riya      ] |
| Take-home salary  [ ₹ 45,000  ]  |
| Payday             [ 1 ]         |
| Bank balance now  [ ₹ 18,500  ]  |
|                                  |
| PLAN RULES                       |
| Emergency buffer  [ ₹ 2,000   ]  |
| Spending floor    [ ₹ 3,000   ]  |
| Bank holidays        [Edit list] |
| Add goal money                   |
| automatically             [Off]  |
|                                  |
| APP                              |
| Dark mode       [Off|On|System]  |
| Bill due reminders         [On]  |
| Payday reminder            [On]  |
| Spending fast alert        [On]  |
|                                  |
| Budgeting tool, not financial    |
| advice.                          |
| [           Log out            ] |
| [        Delete account        ] |
+----------------------------------+
```

Story: 1, 2

Notes:
- Defaults: buffer ₹2,000, spending floor ₹3,000. READ (src/lib/engine/validate.ts:8-9). Holiday list starts from DEFAULT_HOLIDAYS. READ (src/lib/engine/dates.ts:11). "Add goal money automatically" defaults Off; same setting as the tick on the Salary received prompt (see Goals). READ (decision 3, 25 Nov)
- Changing salary, payday, balance, buffer or floor re-runs the engine and adds a decision line on Home.
- Error: "Enter a whole number of rupees." Payday: "Pick a day from 1 to 31."
- Offline: values show, edits are disabled. Reminders are local notifications. READ (PLAN section 6)

## Delete account

```text
+----------------------------------+
| Delete account          [Back]   |
|                                  |
| This deletes, for good:          |
| - Your profile and salary        |
| - All bills, incomes and goals   |
| - All entries                    |
| - Your login                     |
|                                  |
| This cannot be undone.           |
|                                  |
| [     Delete my account      ]   |
|                                  |
| -- Tap Delete my account ------- |
| Delete everything? This cannot   |
| be undone.                       |
| [Cancel]               [Delete]  |
|                                  |
| You can also delete your account |
| from the Delete account page on  |
| our website.                     |
+----------------------------------+
```

Story: 1

Notes:
- Play and Apple need in-app deletion plus a web page. DPDP needs easy deletion. READ (PLAN sections 12 and 13)
- Every child table cascades on user delete. READ (survey section 4). The Clerk login must be deleted too, by a separate call. INFERRED
- Confirm is a second tap: Delete my account opens the popup, and Delete in the popup deletes. Cancel closes it. READ (Shahid decision 4, 25 Nov). If deletion fails: "Could not delete. Nothing was removed. Try again."
- Offline: button disabled with "Deleting needs a connection." No undo, so no Undo bar.

## Salary late sheet

```text
+----------------------------------+
| Salary late?               [x]   |
|                                  |
| Usual payday: 1 Dec              |
| New expected date                |
| [ 8 Dec ]                        |
| Pick a date up to 31 Dec.        |
|                                  |
| Bills due before 8 Dec:          |
| Rent       ₹12,000  due 5 Dec    |
| Internet   ₹699     due 7 Dec    |
|                                  |
| We hold ₹12,699 from this        |
| cycle's spending money, so       |
| these get paid before salary.    |
|                                  |
| [      Update my plan       ]    |
| [  Salary came on time, clear ]  |
+----------------------------------+
```

Story: 5

Notes:
- Bills due before the new date are held from this cycle's spending money (hold bucket). Date capped at the day before the following payday. READ (survey section 3 Late salary)
- The held amount is engine output. Update re-runs the engine and adds a decision line on Home. READ (wireframes Home notes)
- Error: date before payday: "Pick a date after 1 Dec." Offline: Update is disabled.
- Logging Salary received clears the late date. Undo does not bring it back. READ (CLAUDE.md Gotchas)

## Unpaid leave sheet

```text
+----------------------------------+
| Unpaid leave?              [x]   |
|                                  |
| Days of unpaid leave             |
| [ 2 ]                            |
|                                  |
| Your next salary will be lower:  |
| ₹45,000 minus ₹3,000 = ₹42,000   |
|                                  |
| This lowers your Next salary     |
| plan, not today's safe to spend. |
|                                  |
| [      Update my plan       ]    |
| [     No unpaid leave, clear   ] |
+----------------------------------+
```

Story: 5

Notes:
- Cut = min(salary, round(salary x days / 30)), applied only to the next-salary plan. The engine gives the numbers, not AI. READ (survey section 3 Unpaid leave)
- Error: "Enter whole days from 0 to 31." READ (src/lib/validation.ts:103)
- Update re-runs the engine, adds a decision line on Home and shows the cut on Next salary plan.
- Offline: Update is disabled. Logging Salary received clears the days; Undo does not bring them back. READ (CLAUDE.md Gotchas)

## Open questions

- Payday on a Sunday or holiday: does the plan use the working day before or after? The engine has a holiday list. READ (CLAUDE.md, DEFAULT_HOLIDAYS)
- Offline Quick add: block it (as drawn) or queue entries and sync later? PLAN says offline is for viewing only. READ
- Undo of "Salary received" does not restore unpaid leave days or the next salary date. Fix before Quick add ships? READ (CLAUDE.md Gotchas)
- Should onboarding ask for goals, or leave goals to the Goals screen (task 005)? Story 1 lists no goals. READ
- Home: show paid bills as one "Paid:" line (as drawn) or hide them?
- The 5 part-2 questions (bill type, yearly and one-off incomes, goal Saved now, delete confirm, entry history) were answered on 25 Nov and applied in task 006. READ (docs/tasks/006-wireframes-apply-decisions.md)
