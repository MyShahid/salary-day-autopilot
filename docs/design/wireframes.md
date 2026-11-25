# Spendura low-fi wireframes

Draft. Shahid approves. Part 1 of 2.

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
| Name   [ Electricity          ]  |
| Amount [ ₹ 1,200 ]               |
| Due    [ 15 ]  [Monthly|Yearly]  |
|                                  |
| [         See my plan          ] |
+----------------------------------+
```

Story: 1, 4

Notes:
- Yearly also asks the due month (Bill.dueMonth) and maps to the engine's yearly bucket. READ (survey section 3 funding order, prisma/schema.prisma:66)
- See my plan runs the engine and opens Home. No AI in onboarding.
- Empty state: "No other bills" link skips to Home.
- Error on a bill row: "Add an amount and a due day."

## Home

```text
+----------------------------------+
| 18 days to salary (1 Dec)        |
| [Salary late?] [Unpaid leave?]   |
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
- Tapping a type button skips the AI and opens empty fields for that type.
- Error: if AI cannot read the text, fields stay empty with "Could not read that. Fill in the amount and type."
- Undo stays on the bar for a few seconds and reverses the entry. Offline: Save is disabled with "Adding needs a connection."

## Open questions

- Payday on a Sunday or holiday: does the plan use the working day before or after? The engine has a holiday list. READ (CLAUDE.md, DEFAULT_HOLIDAYS)
- Offline Quick add: block it (as drawn) or queue entries and sync later? PLAN says offline is for viewing only. READ
- Undo of "Salary received" does not restore unpaid leave days or the next salary date. Fix before Quick add ships? READ (CLAUDE.md Gotchas)
- Should onboarding ask for goals, or leave goals to the Goals screen (task 005)? Story 1 lists no goals. READ
- Home: show paid bills as one "Paid:" line (as drawn) or hide them?
