# Spendura low-fi wireframes

Draft. Shahid approves. Parts 1 and 2, updated for the 26 Nov decisions (task 012).

Text wireframes at phone width. Layout and words only: no colour, font, icon or logo. All amounts are samples in whole rupees, not engine output. INFERRED (design judgment) unless tagged READ.

## Onboarding step 1

```text
+----------------------------------+
| Step 1 of 6                      |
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
- Payday on a weekend or holiday is planned for the next working day; day 30 in February uses the last day. The app asks once if a logged salary comes earlier (see Settings). READ (src/lib/engine/dates.ts:91-100; PLAN section 6, 26 Nov decisions)

## Onboarding step 2

```text
+----------------------------------+
| Step 2 of 6              [Back]  |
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
| Step 3 of 6              [Back]  |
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
|   Ends 10 Mar 2028. 16 EMIs left.|
| [ + Add EMI ]                    |
| ( ) I have no EMIs               |
|                                  |
| -- Add EMI --------------------- |
| Name          [ Phone EMI ]      |
| Amount        [ ₹ 2,500 ]        |
| Day of month  [ 3 ]              |
| EMIs left     [ 13 ] (optional)  |
| or Last EMI month [ Dec 2027 v ] |
| Ends 3 Dec 2027. 13 EMIs left.   |
| [ + Add progress ] (optional)    |
| [Skip, add later]   [ Save EMI ] |
|                                  |
| [            Next              ] |
+----------------------------------+
```

Story: 1, 4

Notes:
- Add EMI asks only name, amount, day of month and EMIs left, or "Last EMI month" and the app counts. The confirm line shows the end. No "last EMI paid" and no total loan amount. READ (PLAN section 6, 26 Nov decisions)
- "Paid this month? [Yes] [No]" shows only when this month's due day has passed and the app cannot tell. READ (26 Nov decisions)
- Add progress opens optional Start date and Total tenure, used only for a "10 of 23 paid" line. The button name is INFERRED; the optional fields are READ (26 Nov decisions)
- Skip, add later saves the EMI without EMIs left; it can be filled in later from Bills. READ (26 Nov decisions, fill in later). Ending after the last EMI needs an engine task, test first. READ (task 012 Safety notes)
- Rent and EMI are saved with their kind set, so renaming later cannot change priority. READ (CLAUDE.md Gotchas, inferKind)
- Empty state: Next works only when rent has an amount or "I don't pay rent" is ticked. Same for EMIs.

## Onboarding step 4

```text
+----------------------------------+
| Step 4 of 6              [Back]  |
|                                  |
| Other bills                      |
| We keep money aside for these.   |
|                                  |
| Tap to add:                      |
| [Mobile recharge] [Electricity]  |
| [Water] [WiFi / AirFiber]        |
| [Gas cylinder] [DTH] [OTT]       |
|                                  |
| Mobile recharge  ₹351        [x] |
|   Next recharge 24 Dec.          |
| Electricity  ₹1,200  15th    [x] |
|   Changes each month.            |
| [ + Add bill ]                   |
|                                  |
| -- Add or edit bill ------------ |
| Name    [ Mobile recharge      ] |
| Type    [Rent|EMI|Bill]          |
|         [Card|Living]            |
| Amount  [ ₹ 351 ]                |
| How often                        |
| [Monthly] [Every 28 days]        |
| [Every 56 days] [Every 84 days]  |
| [Yearly]                         |
| When does it run out?            |
| [ 24 Dec ]          [Don't know] |
| Next recharge 24 Dec. ₹351 every |
| 28 days.                         |
| [ ] Amount changes each month    |
|                                  |
| [         See my plan          ] |
+----------------------------------+
```

Story: 1, 4

Notes:
- Chips: tap one, it fills Name, Type Bill and How often; the user enters the amount, and the day if known. Mobile recharge picks Every 28 days. Electricity and Water tick "Amount changes each month" (Bill.isVariable). READ (26 Nov decisions)
- How often and "When does it run out?" work as on Bills. Don't know = keep the money this cycle. Monthly asks Due day instead; Yearly asks Due day and Due month. READ (26 Nov decisions). Field swap per choice INFERRED
- Type: same picker and rule as Bills. The name guess only pre-fills it; the saved type wins over the name. READ (Shahid decision 1, 25 Nov). With no guess it pre-fills Bill. INFERRED
- Next goes to step 5. No AI in onboarding. Empty state: "No other bills" link skips to step 5. Error on a bill row: "Add an amount. Add the day if you know it."

## Onboarding step 5

```text
+----------------------------------+
| Step 5 of 6              [Back]  |
|                                  |
| Emergency money                  |
| How much do you want to keep for |
| emergencies?                     |
| [₹1,000]  [₹2,000]  [₹5,000]     |
| [Custom]                         |
| Kept safe for surprises, like a  |
| doctor visit or a repair.        |
|                                  |
| A goal (optional)                |
| Saving for something?            |
| Name      [ Trip to Goa        ] |
| Target    [ ₹ 20,000 ]           |
| Deadline  [ 15 Mar 2027 ]        |
| [ Skip ]                         |
|                                  |
| [            Next              ] |
+----------------------------------+
```

Story: 1, 4

Notes:
- Nothing is preselected: Next stays disabled until one amount is tapped. Custom opens an amount field that takes any whole amount, including ₹0. Changeable in Settings. READ (26 Nov decisions)
- This amount is the engine's buffer, shown as "Emergency money" everywhere. Engine default today is ₹2,000; with this step every user sets their own. READ (src/lib/engine/validate.ts:8; 26 Nov decisions)
- Goal is optional. Skip goes to step 6 with no goal. Same fields as the Goals form; Saved now starts at ₹0. READ (Shahid approved 28 Nov). Saved now ₹0 INFERRED
- Why here: step 6 suggests the goal with the nearest deadline for side-income savings. READ (task 012). Error: "Pick an amount, or Custom." Offline: as step 1.

## Onboarding step 6

```text
+----------------------------------+
| Step 6 of 6              [Back]  |
|                                  |
| Side income                      |
| Do you earn anything besides     |
| salary?                          |
| [No]  [Yes, fixed amount]        |
| [Yes, it changes]                |
|                                  |
| Name  [ Rapido               ]   |
| [ + Add another ]                |
|                                  |
| Save part of it?                 |
| If you earn ₹1,000:              |
| [5% ₹50]    [10% ₹100]           |
| [15% ₹150]  [20% ₹200]           |
| [Custom %]           [Not now]   |
|                                  |
| We suggest adding it to Trip to  |
| Goa (nearest deadline).          |
| [Yes]        [Pick another goal] |
| You chose to save 10% of side    |
| income to Trip to Goa.           |
|                                  |
| [         See my plan          ] |
+----------------------------------+
```

Story: 1, 4

Notes:
- No goes straight to See my plan. Yes, fixed amount opens the Incomes form (amount and day). Yes, it changes asks a name only, e.g. "Rapido", saved as an Irregular income, counted only when logged. READ (26 Nov decisions)
- Save part shows only after "Yes, it changes", and only if step 5 has a goal. INFERRED (task 012 proposed order). Custom takes 1 to 100 %. Each choice shows rupees for ₹1,000 earned. READ (26 Nov decisions)
- Not now saves 0% and shows "You can turn this on later in Settings." Settings then shows "Save part of side income [Off]". READ (PLAN section 6, 28 Nov)
- Round down (15% of ₹350 = ₹52). When the goal is full, the rest goes to spending. Changeable in Settings. Needs an engine task, test first. READ (26 Nov decisions)
- See my plan runs the engine and opens Home. No AI in onboarding. Error: "Add a name, e.g. Rapido." INFERRED
- Pick another goal lists the user's goals. INFERRED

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
| Side income this cycle: ₹6,400   |
| (Rapido ₹4,800, Freelance ₹1,600)|
|                                  |
| SET ASIDE, LEFT AFTER BILLS      |
| Electricity  ₹1,200   due 15 Nov |
| Phone        ₹399     due 20 Nov |
| Goal: Trip   ₹2,000              |
| Emergency money ₹1,000           |
| Paid: Rent, EMI, Internet        |
|                                  |
| WHAT I DID AND WHY               |
| - Kept ₹1,200 for electricity,   |
|   due before salary.             |
| - Put ₹2,000 in Trip after bills.|
| - Counted ₹800 from Rapido that  |
|   you received today.            |
| [See all]                        |
| Salary on 1 Dec refills set-     |
| asides first.     [See plan]     |
|            [ + Add ]             |
|                                  |
| -- Only with leave, top -------- |
| 4 days to salary (30 Nov).       |
| Expected ₹29,000, 1 day unpaid   |
| leave.                       [>] |
| -- With a Not sure day --------- |
| Expected ₹29,000 to ₹30,000 (1   |
| sick day, not sure if paid)  [>] |
+----------------------------------+
```

Story: 2, 4, 5

Notes:
- Short state: a banner on top, "Short by ₹2,300. Bills come first, so safe to spend is ₹0 until salary." Engine gives the status and warnings. READ (survey section 3)
- Salary late? asks the new expected date. Unpaid leave? opens the Unpaid leave sheet calendar. Both re-run the engine and add a decision line. READ (PLAN section 6 late salary; 26 Nov decisions unpaid leave)
- Expected salary line: under the days line, only when leave is logged. Tapping it opens the leave calendar. With Not sure days it shows the range. The amount is engine output. READ (26 Nov decisions)
- Side-income line: shows only when side income was logged this cycle; the engine counts logged income events. Each log adds a decision line like "Counted ₹800 from Rapido that you received today." READ (26 Nov decisions; src/lib/engine/plan.ts:301-325)
- Payday: the Payday check-in card shows at the top (see Payday check-in). The morning after a day with money left, the Next-morning card shows under the days line (see Next-morning card). READ (26 Nov decisions). Placement INFERRED
- Emergency money row is the engine buffer bucket, renamed on screen. READ (26 Nov decisions)
- Offline: shows the last plan with "Last updated 9:40 am. Offline." Add is disabled. READ (PLAN section 6, viewing offline)
- Decision lines are engine sentences with no percentages. AI may only reword them. READ (survey section 3, PLAN section 7)
- "Added ₹2,000 to Trip to Goa. [Not saved? Undo]" shows only on salary day with "Add goal money automatically" on; ₹X is engine output (goal bucket left). READ (decision 3, Claude's default, 25 Nov). Undo takes back only that goal money, one line per goal. INFERRED

## Payday check-in

```text
+----------------------------------+
| -- Notification on payday ------ |
| Payday today. Did your salary    |
| come? Tap to answer.             |
|                                  |
| -- Home card, top -------------- |
| Payday today. Did your salary    |
| come?                            |
| [Yes, ₹29,000]                   |
| [Different amount]               |
| [Not yet]                        |
|                                  |
| -- After Not yet --------------- |
| If it is late, tell us so bills  |
| get paid first.                  |
| [Salary late?]                   |
|                                  |
| -- After Yes, bottom bar ------- |
| Saved ₹29,000 salary.    [Undo]  |
+----------------------------------+
```

Story: 5

Notes:
- ₹29,000 is the engine's expected amount after any leave cut (₹30,000 with 1 unpaid day = ₹1,000 cut). READ (26 Nov decisions; src/lib/engine/plan.ts:141)
- Yes saves Salary received at that amount. Different amount opens Quick add Salary received with the amount pre-filled to edit. After either, the Salary day summary and then the Salary received goal prompt follow. READ (26 Nov decisions). Summary order INFERRED (task 012)
- Not yet shows [Salary late?], which opens the Salary late sheet. The card stays until salary is logged or a late date is set. INFERRED
- Lower amount: the engine says "₹X less than your usual". READ (plan.ts:295). If the full salary came despite Not sure days, the extra goes to spending money; a higher amount is not checked today and needs an engine task, test first. READ (26 Nov decisions)
- Offline: buttons are disabled with "Adding needs a connection." INFERRED

## Salary day summary

```text
+----------------------------------+
| Salary day summary         [x]   |
|                                  |
| This cycle you had ₹2,400 left   |
|                                  |
| [ Save all ₹2,400 ]              |
| [ Save part ]                    |
| [ Add to next cycle's spending ] |
|                                  |
| -- Save part ------------------- |
| [5% ₹120]    [10% ₹240]          |
| [15% ₹360]   [20% ₹480]          |
| [Custom %]                       |
|                                  |
| We suggest adding it to Trip to  |
| Goa (nearest deadline).          |
| [Yes]        [Pick another goal] |
|                                  |
| -- After save, bottom bar ------ |
| Saved ₹240 to Trip to Goa.[Undo] |
+----------------------------------+
```

Story: 4, 5

Notes:
- Shows on payday after the Payday check-in (Yes or Different amount) and before the Salary received goal prompt. INFERRED (task 012). Build first, before the Next-morning card. READ (PLAN section 6, Leftover money)
- ₹X is engine output (money left at the end of the cycle), never AI or app maths. READ (PLAN section 6, Leftover money)
- Save all and Save part use one new engine event (e.g. `moved_to_savings`) with working undo, tests first. Add to next cycle's spending keeps today's roll-forward. READ (Leftover money). Goal suggestion line as in onboarding step 6 INFERRED (task 012)
- Leftovers setting: Ask me shows this sheet; Always keep and Always save skip it. INFERRED. Empty state: ₹0 left, no summary. INFERRED. Offline: buttons disabled.

## Next-morning card

```text
+----------------------------------+
| -- Home, under the days line --- |
| Yesterday you spent ₹180 less    |
| than planned.                    |
| [Keep it]     [Move to savings]  |
|                                  |
| -- After Move to savings ------- |
| Moved ₹180 to Trip to Goa.       |
|                          [Undo]  |
+----------------------------------+
```

Story: 2, 4

Notes:
- Shows on Home under the days line, the morning after a day with money left above a minimum (e.g. ₹100). Ignoring it = Keep it. READ (PLAN section 6, Leftover money). Placement INFERRED (task 012)
- Keep it is the default: the money is spread over the days left, as the engine does today (safe today = spending left ÷ days left). READ (src/lib/engine/plan.ts:607-608)
- ₹X is engine output. Move to savings uses the same `moved_to_savings` event as the Salary day summary, goes to the nearest-deadline goal, and has Undo. READ (Leftover money). Goal choice INFERRED
- Build second, after the Salary day summary. Leftovers "Always keep" hides the card; "Always save" moves it without asking. READ (Leftover money). Hide and auto-move behaviour INFERRED. Offline: buttons disabled.

## Quick add sheet

```text
+----------------------------------+
| Add an entry               [x]   |
| [ 450 swiggy                   ] |
| Try "paid 1200 electricity"      |
|                                  |
| [+ Rapido]  [+ Freelance]        |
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
| (Salary received: Amount starts  |
|  at ₹29,000, expected salary)    |
|                                  |
| [          Save ₹450           ] |
|                                  |
| -- After save, bottom bar ------ |
| Saved ₹450 expense.     [Undo]   |
| Safe to spend today: ₹190        |
| -- After a side income save ---- |
| Saved ₹800 from Rapido. ₹80 went |
| to Trip to Goa.         [Undo]   |
+----------------------------------+
```

Story: 3, 5

Notes:
- Flow: type text, AI fills the check box, user edits or confirms, then Save. Nothing is saved without Save. READ (PLAN sections 1 and 7)
- Tapping a type button skips the AI and opens empty fields for that type. Extra income picks the income from a list, so a planned income is not counted twice. READ (Shahid decision 2, 25 Nov; src/lib/engine/plan.ts:303)
- Side-income chips: one per side income, e.g. [+ Rapido]. A tap opens Extra income with that income picked; the user types the amount. READ (26 Nov decisions). Prefill behaviour INFERRED
- Save %: 10% of ₹800 = ₹80, rounded down, shown on the bar with Undo. READ (26 Nov decisions)
- Salary received pre-fills the expected salary from the engine; the user edits it. READ (26 Nov decisions)
- Money given to family is a normal Expense with a note, e.g. "to Dad". READ (26 Nov decisions)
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
- Opens right after Salary received is saved from Quick add or the Payday check-in. Prompt text, the Yes and No buttons and the "Always add goal money automatically" tick. READ (decision 3, Claude's default, 25 Nov; 26 Nov decisions)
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
|   Ends 10 Mar 2028. 16 EMIs left.|
| BILL                             |
| Electricity ₹1,200  15th Monthly |
| Phone       ₹399    20th Monthly |
| Internet    ₹699    7th  Monthly |
| Recharge    ₹351  24 Dec 28 days |
| YEARLY                           |
| Insurance   ₹9,600  3 Mar Yearly |
|                                  |
| -- Add or edit bill ------------ |
| Name    [ Recharge             ] |
| Type    [Rent|EMI|Bill]          |
|         [Card|Living]            |
| Guessed from the name. Change it |
| if it is wrong.                  |
| Amount  [ ₹ 351 ]                |
| How often                        |
| [Monthly] [Every 28 days]        |
| [Every 56 days] [Every 84 days]  |
| [Yearly]                         |
| When does it run out?            |
| [ 24 Dec ]          [Don't know] |
| Next recharge 24 Dec. ₹351 every |
| 28 days.                         |
| (EMI type: EMIs left [ 16 ])     |
| (Monthly: Due day. Yearly: Due   |
|  day and Due month.)             |
|                                  |
| [ Save ]           [Delete bill] |
+----------------------------------+
```

Story: 1, 4

Notes:
- Type: the name guess only pre-fills it ("home loan" selects EMI); the user can change it. The saved type wins over the name, so a rename never changes priority. Needs an additive `kind` column on Bill (later dev task). Guess keywords add PG, maintenance, home loan, gold loan, Bajaj, credit card names, school fees; not "kiraya". The guess lives in shared UI code, not engine inferKind. READ (Shahid decision 1, 25 Nov)
- Order: types are always paid rent, EMI, bill, card, yearly, living (safety rule). Drag reorders only inside a type, saved in the existing Bill.priority column. No drag across types. READ (Shahid decision 1, 25 Nov)
- How often: Monthly / Every 28 days / Every 56 days / Every 84 days / Yearly. Day-based ones ask "When does it run out?" (the Airtel / Jio app shows "Valid till"); Don't know = keep the money this cycle. READ (26 Nov decisions). DB has only monthly and yearly today; new values are later dev work. READ (survey section 4). Yearly is only in How often: picking it puts the bill in the YEARLY group, and the Type picker has no Yearly. READ (PLAN section 6, Shahid 28 Nov)
- The app learns the next date from the logged Bill paid. Reminder one day before: "Recharge due tomorrow, ₹351". Once a year two 28-day recharges fall in one cycle; the engine keeps money for both (test this case). READ (26 Nov decisions)
- EMI type shows EMIs left (optional) or Last EMI month, with the confirm line "Ends 10 Mar 2028. 16 EMIs left." Any detail skipped in setup (date, EMIs left) can be added here later. READ (26 Nov decisions)
- Empty state: "No bills yet. Add rent, EMIs and bills so we keep money for them." and [+ Add]. Error: "Add an amount and a due day from 1 to 31." Yearly with no month: "Pick the month it is due." INFERRED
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
| Rapido              Irregular    |
|   Counted only when you log it.  |
|                                  |
| -- Add or edit income ---------- |
| Name    [ Roommate share       ] |
| Amount  [ ₹ 3,000 ]              |
| [Monthly|Yearly|One-off]         |
| [Irregular]                      |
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
- Irregular (e.g. Rapido): name only, no amount, day or "Sure to come?"; counted only when logged with + Add or its Quick add chip. READ (26 Nov decisions). Hidden fields INFERRED. New IncomeFrequency value, later dev work. READ (survey section 4)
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
| Emergency money          ₹2,000  |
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
| Unpaid leave, 1 day          [x] |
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
- Leave days are listed on their date, "Unpaid leave, 1 day" or "Leave, not sure if paid". READ (26 Nov decisions). Row text INFERRED. [x] removes that day, same as clearing it in the calendar. INFERRED. Today only a day count is stored (unpaidLeaveDays); dates need later dev work. READ (CLAUDE.md Gotchas)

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
| Emergency money   [ ₹ 1,000   ]  |
| Spending floor    [ ₹ 3,000   ]  |
| Bank holidays        [Edit list] |
| Payday on a holiday              |
|                   [Before|After] |
| Add goal money                   |
| automatically             [Off]  |
| Leftovers                        |
| [Ask me|Always keep|Always save] |
|                                  |
| SIDE INCOME                      |
| Save 10% of side income to       |
| Trip to Goa               [Edit] |
| Last cycle: 10% of ₹6,400 = ₹640 |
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
- Defaults: emergency money is what the user picked in onboarding step 5; the engine default today is ₹2,000. Spending floor ₹3,000. READ (src/lib/engine/validate.ts:8-9; 26 Nov decisions). Holiday list starts from DEFAULT_HOLIDAYS. READ (src/lib/engine/dates.ts:11). "Add goal money automatically" defaults Off; same setting as the tick on the Salary received prompt (see Goals). READ (decision 3, 25 Nov)
- Payday on a holiday: After by default (today's engine). When a logged salary date is earlier, the app asks once: "Salary came on Friday. Does it always come before the weekend?" [Yes] [No]; the answer sets this rule. READ (26 Nov decisions; src/lib/engine/dates.ts:91-100)
- Leftovers: Ask me / Always keep / Always save, used by the Salary day summary and the Next-morning card. READ (PLAN section 6, Leftover money). Ask me as default INFERRED
- Side income: Edit changes the save % (5 / 10 / 15 / 20 / Custom) and the goal. Here the rupee amounts use the user's real side income. READ (26 Nov decisions) If Not now was picked in setup, this row reads "Save part of side income [Off]". READ (PLAN section 6, 28 Nov)
- Changing salary, payday, balance, emergency money or floor re-runs the engine and adds a decision line on Home.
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
| Tap the days you took leave.     |
|                                  |
| November 2026                    |
| Mo  Tu  We  Th  Fr  Sa  Su       |
|                          1       |
|  2   3   4   5   6   7   8       |
|  9  10  11  12U 13? 14  15       |
| 16  17  18  19  20  21  22       |
| 23  24  25  26  27  28  29       |
| 30                               |
| U = Unpaid      ? = Not sure     |
| Tap again: Unpaid, Not sure, off.|
|                                  |
| Usual salary            ₹30,000  |
| 1 day unpaid            -₹1,000  |
| 1 day not sure: planned unpaid   |
| Expected ₹28,000 to ₹29,000      |
|                                  |
| Not sure? We plan it as unpaid   |
| to keep you safe. Your payday    |
| amount settles it.               |
|                                  |
| [      Update my plan       ]    |
| [     No unpaid leave, clear   ] |
+----------------------------------+
```

Story: 5

Notes:
- Opened from Home [Unpaid leave?] or the expected-salary line. No new tab. Each tapped day is Unpaid or Not sure. READ (26 Nov decisions)
- The engine uses the count: Unpaid plus Not sure days, cut = min(salary, round(salary x days / 30)), applied only to the next-salary plan. READ (26 Nov decisions; src/lib/engine/plan.ts:141). Not sure days need an engine task, test first. READ (task 012 Safety notes)
- Range: low end cuts all marked days, high end cuts only Unpaid days. INFERRED. If the full salary comes, the extra goes to spending money. READ (26 Nov decisions)
- Update re-runs the engine, adds a decision line on Home, shows the expected-salary line on Home and the cut on Next salary plan. Leave days also show in Entry history. READ (26 Nov decisions)
- Error: "Pick days in this cycle only." INFERRED. Offline: Update is disabled. Logging Salary received clears the days; Undo does not bring them back. READ (CLAUDE.md Gotchas)

## Open questions

- Payday on a Sunday or holiday: answered 26 Nov (plan for after, ask once, Settings rule) and drawn in task 012. READ (PLAN section 6, 26 Nov decisions)
- Offline Quick add: block it (as drawn) or queue entries and sync later? PLAN says offline is for viewing only. READ
- Undo of "Salary received" does not restore unpaid leave days or the next salary date. Fix before Quick add ships? READ (CLAUDE.md Gotchas)
- Goals in onboarding: optional goal with [Skip] in step 5, approved by Shahid 28 Nov and drawn in task 012. READ (docs/tasks/012-wireframes-26-nov-decisions.md)
- Home: show paid bills as one "Paid:" line (as drawn) or hide them?
- The 5 part-2 questions (bill type, yearly and one-off incomes, goal Saved now, delete confirm, entry history) were answered on 25 Nov and applied in task 006. READ (docs/tasks/006-wireframes-apply-decisions.md)
