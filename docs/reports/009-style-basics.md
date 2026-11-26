# 009 report: Style basics

## Summary
Wrote docs/design/style-basics.md with the 7 required sections, palette A only, Inter 6-size scale, money rules and component specs.
All 37 checked colour pairs pass (text 4.5:1, UI 3:1), computed by a local Node script with no install.
Docs only. No code, no install, no DB.

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- `git fetch origin` ran clean. origin/main top is 3bf7e44. READ
- Uncommitted before this run: docs/PROJECT_STATE.md (Next step text naming task 009 and 010), untracked .claude/skills/ui-mobile/ and docs/tasks/009-style-basics.md. All three are the setup for this task (task file, the skill it reads, the state note saying 009 is approved). Not other work, so I went on. READ (git diff docs/PROJECT_STATE.md)
- `git log -- docs/design` last touched by 0d4e6f6 (task 008). READ
- Task Status was "approved". READ

## Files changed
- docs/design/style-basics.md: new, the style sheet.
- docs/reports/009-style-basics.md: new, this report.
- docs/tasks/009-style-basics.md: Status set to done-pending-audit.

## Sources used
- docs/tasks/009-style-basics.md Context facts (all hex values, ratios from 008, font, nav, motion). READ
- .claude/skills/ui-mobile/SKILL.md, read in full, including the Spendura overrides. READ
- docs/design/wireframes.md: Home, Quick add, Salary received goal prompt, Bills, Incomes, Goals, Entry history, Salary late and Unpaid leave sheets (screen names, copy, empty states). READ
- src/lib/engine/types.ts:159 status union. READ
- docs/PLAN.md:85 dark mode in Settings. READ
- frontend-design was not fetched. Its rules (4 to 6 hex, 1 or 2 families, clear scale, one motion moment) came from the task file. READ (task file)

## Contrast script
Two local Node files in the session scratchpad, no packages: contrast.js (30 pairs, 28 checked plus 2 dividers marked n/a) and extra.js (9 pressed and background pairs). Same code in both:

```js
function lum(hex){const n=hex.replace('#','');const c=[0,2,4].map(i=>parseInt(n.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}
function ratio(a,b){const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+0.05)/(y+0.05);}
```

Each pair is [mode, use, fg, bg, min], printed as ratio and PASS or FAIL. This is the WCAG 2.1 relative luminance formula. READ (script ran)

## Commands run
- `git status`, `git fetch origin`, `git log origin/main --oneline -30`, `git diff docs/PROJECT_STATE.md`, `git log --oneline -5 -- docs/design`: see Step 0.
- `node contrast.js`: 28 PASS, 2 n/a (dividers), "failures: 0". Sample: on-okay on okay light 5.48:1 (lowest text pair), border-strong on surface dark 3.50:1 (lowest UI pair). READ
- `node extra.js`: 9 PASS, 0 FAIL. Lowest: text-secondary on surface-pressed dark 5.60:1. READ
- The 008 ratios repeat exactly in the script output (9.93, 9.40, 17.06, 7.58, 15.20, 7.31, 5.48, 12.08, 6.47, 10.49, 13.99, 7.29). READ
- `grep -c "^## " docs/design/style-basics.md`: 7. READ
- The em dash grep from Done means, on both files: no output. READ (run after writing this report)

## Done means
- 7 sections with the exact names: PASS. grep prints 7, headings are Colour tokens, Status chips, Type scale, Money numbers, Spacing and touch, Components, Open questions. READ
- Colour tokens table with brand, background, surface, text, text-secondary, border, okay, tight, short and on-colours, light and dark: PASS. Every text pair has a ratio from the script, all at or above 4.5:1. READ
- Status chips with word, icon name, light and dark colours, accessibilityLabel: PASS. READ
- Type scale, Inter only, 6 sizes, size, line height, weight, use, display (48) is largest and is the Home number: PASS. READ
- Money numbers: ₹ prefix, Indian grouping, no decimals, tabular-nums, 3 examples (₹640, ₹18,500, ₹1,25,000), Android tnum test as steps for later: PASS. READ
- Spacing and touch: 4/8/16/24/32/48, 48dp, screen padding 16, radius 8/12/20/999: PASS. READ
- Components: button (primary, secondary, pressed, disabled), list row, bottom sheet, tab bar, floating "+ Add", empty state, each with screens: PASS. READ
- Report lists sources and the contrast script: PASS. READ
- Verify commands: grep count 7 PASS; em dash grep empty PASS. READ

## Found, not fixed
- ui-mobile's own code samples keep 44pt and iOS hex values below the overrides block. The overrides win, but a reader skimming the samples could copy them. Not edited (out of scope). READ (.claude/skills/ui-mobile/SKILL.md)
- design-research.md lists secondary #475569 "on white 7.58:1". On the #F8FAFC background it is 7.24:1. Still passes; style-basics.md lists both. READ (script)
- No destructive button style was asked for, but Delete account will need one. Logged as Open question 4. INFERRED

## Could not verify
- Ionicons icon names (checkmark-circle, contrast, alert-circle, add) and that @expo/vector-icons ships with Expo. Not checked, no web or package lookup. INFERRED
- Android picking a static Inter file by fontFamily, not fontWeight. INFERRED
- How any colour, size or radius looks on a real phone. Needs task 010.
- Hermes `Intl.NumberFormat('en-IN')` support. Open question 2.
