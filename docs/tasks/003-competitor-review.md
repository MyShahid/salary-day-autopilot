# 003: Competitor review of 4 money apps
Type: investigation
Goal: Write docs/design/competitor-review.md with good and bad patterns from 4 money apps, each pattern tied to a Spendura story or screen.

Context facts:
- Design phase step 2: "Look at 3 or 4 money apps; note good and bad patterns. Copy patterns, never looks." (docs/PLAN.md section 9, READ)
- Next step after this is wireframes for: Onboarding (4 steps), Home, Quick add sheet, Bills, Goals, Entry history, Settings, Delete account. (docs/PLAN.md section 9 step 3, READ)
- Product: mobile app (Android first, then iOS) for salaried people in India. Shows what is safe to spend until the next salary and explains every decision in plain words. (docs/PROJECT_STATE.md "What it is", READ)
- AI rule: AI never calculates money. The engine calculates, AI only reads input and explains results. (docs/PLAN.md section 1, READ)
- The 5 stories, short form (docs/design/user-stories.md, READ):
  1. Sign up and enter salary, payday, balance, bills, EMIs and rent once.
  2. See one "safe to spend today" number with the reason behind it.
  3. Log a spend or payment in seconds by typing "450 swiggy".
  4. Rent, EMIs, bills and goals set aside before spending.
  5. Plan adjusts when salary comes late or is cut for unpaid leave.
- Not covered by a story: Settings (buffer, spending floor, holiday list, dark mode), offline viewing, forgot password, delete account. (docs/design/user-stories.md, READ)
- Not in v1: categories, charts, multiple accounts and cards, SMS/UPI paste, receipt scan, monthly review (v1.1); "Can I afford it?" chat, PDF import, Hindi UI, widget (v2). Not doing: auto-reading SMS. (docs/PLAN.md section 6, READ)
- Today's web Home shows: status banner, safe-to-spend, next action, warnings, log form, upcoming bills, goals, recent entries, decision list, next-salary card. (docs/reports/000-survey.md section 2 Pages, READ)
- Apps to review (proposed by /next, Shahid confirms at approval):
  1. YNAB (budget-first, "give every dollar a job").
  2. Goodbudget (envelope budgeting).
  3. Money Manager by Realbyte (manual expense tracker, popular in India).
  4. Axio, formerly Walnut (Indian expense tracker).
- Writing rules: short English, no em dashes, tag claims READ (with source URL) or INFERRED (from memory, not checked). (CLAUDE.md Workflow, READ)
- Shahid added a marketing angle at approval (25 Nov): marketing is his main focus; he wants to know how each app pitches itself and what users complain about, so Spendura can stand out. (Shahid in chat, READ)
- Marketing plan (docs/PLAN.md section 15, READ): before launch, landing page with waitlist, build in public on LinkedIn/X, 20+ testers (12+ active via WhatsApp group), short Hinglish reels. Launch: honest Play listing, Reddit personal finance India, Product Hunt, ask testers for reviews. After: payday reminder, shareable safe-to-spend card (no amounts unless chosen). Free core forever, optional Pro. Never sell data, never push loans.

Method:
- Use WebSearch for each app's own site, store listing or help pages. Search only for app names and features. Put no user or project details in queries.
- If a source cannot be found or checked, keep the point but tag it INFERRED.
- Do not install apps, sign up or download anything.

Format for docs/design/competitor-review.md:
- Title, one line "Draft. Shahid approves."
- One "## " section per app (4 sections). In each: one line what it is, then lines starting "Good:", "Bad:", "Copy:", "Pitch:", "Complaints:".
- "Pitch:" is how the app describes itself (its main one-line claim), paraphrased, from its site or store listing.
- "Complaints:" is the top 2 or 3 user complaints, from store reviews, Reddit or review sites. Paraphrase; no reviewer names.
- Every "Copy:" item names a story number (1 to 5) or one of the 8 wireframe screens.
- Section "## Takeaways for wireframes": max 5 bullets.
- Last section "## What makes Spendura different": max 3 bullets, each tied to a complaint or pitch gap above, usable as a marketing line.
- No logos, colours, screenshots or exact UI text copied. Patterns only.
- Max 80 lines.

Files likely touched:
- docs/design/competitor-review.md (new)
- docs/reports/003-competitor-review.md (new)
- docs/tasks/003-competitor-review.md (Status only)

Done means:
- competitor-review.md has exactly 6 "## " sections (4 apps + Takeaways + What makes Spendura different).
- Each app section has at least one Good, Bad, Copy, Pitch and Complaints line.
- Every Copy line names a story number or a wireframe screen.
- No Copy item or difference bullet uses a v1.1, v2 or "Not doing" feature.
- Every "What makes Spendura different" bullet points to a complaint or pitch above.
- Every claim tagged READ (with URL) or INFERRED.
- File is 80 lines or fewer.
- Verify with: `grep -c "^## " docs/design/competitor-review.md` prints 6, `grep -c "^Copy:" docs/design/competitor-review.md` and `grep -c "^Complaints:" docs/design/competitor-review.md` each print at least 4, `wc -l docs/design/competitor-review.md` is 80 or less, and `grep -n "—" docs/design/competitor-review.md docs/reports/003-competitor-review.md` prints nothing.

Out of scope:
- Wireframes, style, mockups (later design steps).
- Editing user-stories.md, PLAN.md, PROJECT_STATE.md, CLAUDE.md or any code.
- Pricing or business model analysis.
- A full marketing plan, landing page copy or reels scripts (later tasks).

Safety notes: docs only. No DB, no migrations, no engine change, no secrets. Web search only, no downloads, no personal details in queries.

Status: accepted
