# 004: Low-fi wireframes part 1: Onboarding, Home, Quick add
Type: investigation
Goal: Write docs/design/wireframes.md with text (ASCII) low-fi wireframes for Onboarding (4 steps), Home and the Quick add sheet.

Context facts:
- Design phase step 3: "Low-fi wireframes: Onboarding (4 steps), Home, Quick add sheet, Bills, Goals, Entry history, Settings, Delete account." (docs/PLAN.md section 9, READ). This task does only the first 3 screens. Bills, Goals, Entry history, Settings, Delete account are task 005.
- Next design steps: style basics (step 4), then high-fi mockups of Home and Onboarding only (step 5). So wireframes show layout and content, not colour or font. (docs/PLAN.md section 9, READ)
- Product: mobile app (Android first, then iOS) for salaried people in India. Shows what is safe to spend until the next salary and explains every decision in plain words. (docs/PROJECT_STATE.md "What it is", READ)
- AI rule: AI never calculates money. Engine calculates; AI only reads input and explains results. Every AI output is a structured entry checked by zod and confirmed by the user. (docs/PLAN.md sections 1 and 7, READ)
- Money is whole rupees. No decimals on any amount. (CLAUDE.md Code rules, READ)
- Stories (docs/design/user-stories.md, READ):
  1. Sign up and enter salary, payday, balance, bills, EMIs and rent once.
  2. See one "safe to spend today" number with the reason behind it.
  3. Log a spend or payment in seconds by typing "450 swiggy".
  4. Rent, EMIs, bills and goals set aside before spending.
  5. Plan adjusts when salary comes late or is cut for unpaid leave.
- v1 scope (docs/PLAN.md section 6, READ):
  - Sign up / log in (email + Google; Apple when iOS ships), forgot password, delete account.
  - Onboarding: salary, payday, current balance, bills, EMIs, rent.
  - Home: "Safe to spend today", days to salary, buckets, "What I did and why" decisions.
  - Quick add: expense, card spend, extra income, bill paid, salary received, with undo.
  - AI quick add from plain text ("450 swiggy", "paid 1200 electricity").
  - Late salary and unpaid leave. Next salary plan.
  - Works offline for viewing; syncs when online.
- Not in v1: categories, charts, multiple accounts and cards, SMS/UPI paste, receipt scan, monthly review (v1.1); "Can I afford it?" chat, PDF import, Hindi UI, widget (v2). Not doing: auto-reading SMS. (docs/PLAN.md section 6, READ)
- Today's sign-up fills the account with fake sample data and a 26,000 balance; onboarding replaces this. (docs/PLAN.md section 3 row 3, READ)
- Today's web Home shows: status banner, safe-to-spend, next action, warnings, log form, upcoming bills, goals, recent entries, decision list, next-salary card. (docs/reports/000-survey.md section 2 Pages, READ)
- Engine bucket funding order: carry, rent, emi, bill, card, yearly, living, buffer, goal, hold, spending. Expenses never use bill money. (docs/reports/000-survey.md section 3, READ)
- Engine gives a status ("short" when there is a shortfall), warnings, and plain-English decision sentences with no percentages. (docs/reports/000-survey.md section 3 Invariant check, READ)
- Takeaways from the competitor review (docs/design/competitor-review.md, READ):
  - Home leads with one number and one reason, not envelopes or a ledger (story 2).
  - Quick add sheet: amount first, text like "450 swiggy", saved in one tap (story 3).
  - Bills and Goals show money already set aside before "safe to spend" (story 4).
  - Onboarding stays at 4 steps with Indian words; no budgeting method to learn (story 1).
  - Copy: "left after bills" next to each set-aside, not a full ledger (Home). Refill set-asides when salary lands (Home next-salary card).
- Writing rules: short English, no em dashes, tag claims READ or INFERRED. (CLAUDE.md Workflow, READ)
- Shahid approved ASCII text wireframes on 25 Nov. Figma comes later at the high-fi step. (Shahid in chat, READ)

Format for docs/design/wireframes.md:
- Title, one line "Draft. Shahid approves. Part 1 of 2."
- One "## " section per screen: "Onboarding step 1" to "Onboarding step 4", "Home", "Quick add sheet" (6 sections), then "## Open questions" (max 5 bullets).
- Each screen section: a fenced text block, max 25 lines, about 36 characters wide (phone width), then a "Story:" line naming story numbers, then "Notes:" with max 4 bullets (empty state, error, offline, undo where relevant).
- Use sample amounts in whole rupees (for example ₹45,000). No real user data.
- Sign up / log in is a single Clerk screen; show it only as a line in Onboarding step 1 notes, not a full wireframe.
- Quick add must show: free text box, the 5 entry types, the AI confirm step (parsed amount and type shown for the user to confirm or edit), and undo after save.
- Home must show: safe to spend today, days to salary, the reason, set-asides, decisions, and how late salary or unpaid leave is reached.
- No colours, fonts, icons or logos. No v1.1, v2 or Not doing features.
- Max 220 lines.

Files likely touched:
- docs/design/wireframes.md (new)
- docs/reports/004-wireframes-part-1.md (new)
- docs/tasks/004-wireframes-part-1.md (Status only)

Done means:
- wireframes.md has exactly 7 "## " sections (4 onboarding + Home + Quick add sheet + Open questions).
- Every screen section has one fenced block, a "Story:" line and a "Notes:" line.
- Onboarding steps together collect salary, payday, current balance, rent, EMIs and bills.
- Home and Quick add cover every item listed in Format.
- No v1.1, v2 or Not doing feature appears.
- No amount has decimals.
- Verify with: `grep -c "^## " docs/design/wireframes.md` prints 7, `grep -c "^Story:" docs/design/wireframes.md` prints 6, `wc -l docs/design/wireframes.md` is 220 or less, and `grep -n "—" docs/design/wireframes.md docs/reports/004-wireframes-part-1.md` prints nothing.

Out of scope:
- Bills, Goals, Entry history, Settings, Delete account screens (task 005).
- Colour, font, dark mode, high-fi mockups, prototypes, store assets.
- Editing user-stories.md, competitor-review.md, PLAN.md, PROJECT_STATE.md, CLAUDE.md or any code.
- Any design tool or image file.

Safety notes: docs only. No DB, no migrations, no engine change, no secrets. No web access needed.

Status: accepted
