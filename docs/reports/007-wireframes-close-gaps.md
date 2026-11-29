# 007 report: Close the last wireframe gaps

## Summary
Onboarding step 4 now uses the Bills Type picker and Due month; Home has the "Added ₹2,000 to Trip to Goa. [Not saved? Undo]" line; new section "Salary received goal prompt" after Quick add sheet. READ
All fenced lines are 36 characters. One Done-means grep ("Monthly|Yearly" prints nothing) fails only on the Incomes picker, which is out of scope. READ

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- Uncommitted before start: docs/PROJECT_STATE.md (Next step line for 007) and untracked docs/tasks/007-wireframes-close-gaps.md. Both from /next for this task, so no stop. READ (git diff)
- `git fetch origin` ok. origin/main head 3bf7e44. READ
- Last commits on wireframes.md: 481726f (006), 7b5e5b5 (005), 7d7b0eb (004). READ
- Task Status was "approved". READ

## Files changed
- docs/design/wireframes.md: Onboarding step 4 form and notes, Home block and one note, new Salary received goal prompt section. READ
- docs/reports/007-wireframes-close-gaps.md: this report (new). READ

## What changed
- Onboarding step 4: removed `Due [ 15 ] [Monthly|Yearly]`. Form is now Name, the two Type lines copied from Bills, Amount, Due day, `Due month [ March v ] (Yearly)`. Old first note replaced by two notes: Type pre-fills from the name guess, else Bill (READ, decision 1); Yearly shows Due month (READ, survey, schema.prisma:66). Rent and EMI kept in the picker so it matches Bills (INFERRED). The "Guessed from the name" helper lines were not copied into the block, to keep it short; the note says it. INFERRED
- Home: two block lines after the Salary late / Unpaid leave row: `Added ₹2,000 to Trip to Goa.` and `[Not saved? Undo]`, plus a blank line. One note: shows only on salary day with auto-add on, ₹X is engine output (READ, decision 3); Undo takes back only that goal money (INFERRED).
- New `## Salary received goal prompt` after `## Quick add sheet`: sheet with two goal rows (Trip to Goa ₹2,000, New phone ₹500), Yes/No buttons, the "Always add goal money automatically" tick, Done. Story: 4, 5. Notes cover: prompt and tick (READ, decision 3), ₹X engine output (READ), several goals one row each in deadline order (INFERRED), tick = Settings switch, default Off, no prompt when on (READ), Undo of Salary received removes goal money (READ), empty state, offline, error (empty/offline READ from Quick add notes; error text INFERRED).

## Block heights (lines inside each fence, READ from awk)
Onboarding 1: 17, 2: 15, 3: 17, 4: 21 (was 18), Home: 28 (was 25), Quick add: 22, Salary received goal prompt: 18 (new), Bills: 29, Incomes: 28, Goals: 23, Next salary plan: 25, Entry history: 29, Settings: 26, Delete account: 22, Salary late: 19, Unpaid leave: 15.

## Commands run
- `grep -c "^## " docs/design/wireframes.md` -> 17. READ
- `grep -c "^Story:" docs/design/wireframes.md` -> 16. READ
- `grep -n "Monthly|Yearly" docs/design/wireframes.md` -> `303:| [Monthly|Yearly|One-off]         |` (Incomes section). READ
- em dash grep on wireframes.md and this report -> nothing. READ (report checked after writing)
- `LC_ALL=C.UTF-8 awk` width check over every ```text block -> no line differs from 36. Char-aware confirmed: line 134 (has ₹) is 36 in C.UTF-8 and 38 in LC_ALL=C. READ
- `git diff --stat` -> docs/PROJECT_STATE.md 2 +-, docs/design/wireframes.md 49 +++/5 -; report is untracked (new). READ

## Done means
- Onboarding step 4 form and notes: PASS. READ (diff)
- New section placed after Quick add sheet with prompt, Yes, No, tick, sample amounts, Story, Notes incl. empty, offline, engine output, several goals; decision 3 tagged READ: PASS. READ
- Home line wrapped to 36 chars plus note, tagged READ: PASS. READ
- Every fenced line 36 chars, no em dashes, other sections unchanged: PASS. READ (awk, grep, diff touches only the 3 sections)
- Report written: PASS. READ
- Verify greps: 17 PASS, 16 PASS, em dash PASS, awk PASS, diff stat PASS. "Monthly|Yearly prints nothing": FAIL on the letter. The only hit is the Incomes picker `[Monthly|Yearly|One-off]`, which is required by decision 2 and outside this task's allowed sections. Onboarding step 4 has no hit. READ

## Found, not fixed
- The Done-means grep pattern also matches the Incomes picker. A tighter check would be `grep -n "\[Monthly|Yearly\]"`, which prints nothing. READ (pattern) / INFERRED (intent)
- Goals screen says New phone gets ₹0 "this cycle"; the prompt sample uses ₹500 for New phone "last cycle". Different cycles, so not a conflict, but a reader may trip on it. INFERRED
- Home sample still says "18 days to salary" while the Added line only shows on salary day. The block mixes states, like other blocks with sub-states. INFERRED

## Could not verify
- Whether the engine output already exposes "goal bucket left at end of last cycle" per goal. Not checked in code (docs-only task). INFERRED
