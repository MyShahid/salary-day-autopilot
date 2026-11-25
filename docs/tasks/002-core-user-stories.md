# 002: Draft the 5 core user stories
Type: small change
Goal: Write docs/design/user-stories.md with 5 one-line core user stories for Spendura v1, each traced to the plan's v1 scope.

Context facts:
- Design phase step 1 is "Write the 5 core user stories (one line each)." (docs/PLAN.md section 9, READ)
- Roadmap Phase 0 Prep (to 10 Dec): "Name, user stories, wireframes. No heavy coding." (docs/PLAN.md section 10, READ)
- Product: mobile app (Android first, then iOS) for salaried people in India. Shows what is safe to spend until the next salary and explains every decision in plain words. Shahid is the first user. (docs/PROJECT_STATE.md "What it is", READ)
- v1 scope (docs/PLAN.md section 6, READ):
  - Sign up / log in (email + Google; Apple when iOS ships), forgot password, delete account
  - Onboarding: salary, payday, current balance, bills, EMIs, rent
  - Home: "Safe to spend today", days to salary, buckets, "What I did and why" decisions
  - Quick add: expense, card spend, extra income, bill paid, salary received, with undo
  - Bills, incomes and goals screens
  - Late salary and unpaid leave
  - Next salary plan
  - Reminders: bill due, payday, "you are spending fast" (local notifications)
  - AI quick add from plain text ("450 swiggy", "paid 1200 electricity")
  - Settings: buffer, spending floor, holiday list, dark mode
  - Works offline for viewing; syncs when online
- Not in v1: categories, charts, multiple accounts and cards, SMS/UPI paste, receipt scan, monthly review (v1.1); "Can I afford it?" chat, PDF import, Hindi UI, widget (v2). Not doing: auto-reading SMS. (docs/PLAN.md section 6, READ)
- AI rule: AI never calculates money. The engine calculates, AI only reads input and explains results. (docs/PLAN.md section 1, READ)
- Next design step (wireframes) needs these screens: Onboarding (4 steps), Home, Quick add sheet, Bills, Goals, Entry history, Settings, Delete account. (docs/PLAN.md section 9 step 3, READ)
- App in Shahid's own words: "Spendura tells salaried people in India how much they can safely spend today until their next salary. It plans rent, EMIs, bills and goals first, and explains every decision in plain words. I built it because my own salary used to run out before the month ended." The stories must fit this. (docs/PROJECT_STATE.md "Open items for Shahid", READ)
- Writing rules: short English, no em dashes, tag claims READ or INFERRED. (CLAUDE.md Workflow, READ)

Format for the file:
- Title, one-line note "Draft. Shahid approves."
- 5 stories, numbered, each one line: "As a salaried person, I want X, so that Y."
- Under each story, one line "Scope:" naming the v1 scope bullets it covers (quote them).
- Last section "Not covered by a story": any v1 scope bullet that no story covers.
- Max 40 lines.

Files likely touched:
- docs/design/user-stories.md (new)
- docs/reports/002-core-user-stories.md (new)

Done means:
- docs/design/user-stories.md exists with exactly 5 numbered one-line stories.
- Every story has a Scope line that quotes only bullets from PLAN.md section 6 v1.
- No story uses a v1.1, v2 or "Not doing" feature.
- "Not covered by a story" section lists every uncovered v1 bullet (or says "none").
- No em dashes in the new files.
- Verify with: `grep -c "^[0-9]\. As a" docs/design/user-stories.md` prints 5, and `grep -n "—" docs/design/user-stories.md docs/reports/002-core-user-stories.md` prints nothing.

Out of scope:
- Competitor review, wireframes, style, mockups (later design steps).
- Editing PLAN.md, PROJECT_STATE.md, CLAUDE.md or any code.
- Filling Shahid's open items.

Safety notes: docs only. No DB, no migrations, no engine change, no secrets, no tests needed.

Status: accepted
