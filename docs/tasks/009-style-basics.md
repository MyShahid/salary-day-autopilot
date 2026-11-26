# 009: Style basics (colour, type, spacing, status chips, light and dark)
Type: investigation
Goal: Write docs/design/style-basics.md, the one style sheet that high-fi mockups (design step 5) and later apps/mobile code will follow, built from the task 008 picks.

Context facts:
- PLAN section 9 step 4: "Style basics: one brand colour, one font, light and dark mode, big numbers for money, colour + text for warnings." Step 5: high-fi mockups of Home and Onboarding only. (READ, docs/PLAN.md section 9)
- Settings has a dark mode option. (READ, docs/PLAN.md:85)
- Target: Expo React Native, Android first, then iOS. No apps/mobile folder exists yet, so this task is a doc, not code. (READ, CLAUDE.md Stack; `ls apps` fails)
- Skill pick (task 008): ui-mobile (alinaqi) as the rulebook, frontend-design (Anthropic) as an anti-generic check for colour and type only. ui-mobile rules: 44pt touch targets (use 48dp on Android), WCAG AA 4.5:1 text and 3:1 large text or UI, accessibilityRole and accessibilityLabel on every control, spacing 4/8/16/24/32/48, type scale, pressed states, skeleton loaders, motion 200 to 300ms. Override ui-mobile's iOS hex values (#007AFF) with our palette. frontend-design: name 4 to 6 hex colours, 1 or 2 type families, a clear type scale, one purposeful motion moment. (READ, docs/design/design-research.md "Design skill")
- ui-mobile is installed as a project skill at .claude/skills/ui-mobile/SKILL.md (MIT, LICENSE next to it), with a "Spendura overrides" block at the top that wins over its iOS defaults. /do reads that file first. It auto-loads only for .tsx/.jsx files, so read it by path. (READ, installed 26 Nov)
- frontend-design is not installed. Source if needed: https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md (READ, design-research.md). Do not install anything.
- Brand palette options (task 008, ratios from a WCAG script, READ):
  - A Deep indigo: brand #3730A3 (on white 9.93:1), dark tint #A5B4FC (on #121212 9.40:1). Recommended in 008.
  - B Bank blue: brand #1D4ED8 (6.70:1), dark tint #93C5FD (10.39:1).
  - C Plum violet: brand #6D28D9 (7.10:1), dark tint #C4B5FD (10.15:1).
  - Shahid picked A, Deep indigo, on 26 Nov (READ, chat). Use A only.
- Neutrals (all options): light text #0F172A on #F8FAFC (17.06:1), secondary #475569 on white (7.58:1). Dark background #121212 (not pure black, Material dark theme), text #E2E8F0 (15.20:1), secondary #94A3B8 (7.31:1). Avoid saturated colours on dark surfaces. (READ, design-research.md "Colour direction")
- Status colours (engine status "okay" | "tight" | "short", src/lib/engine/types.ts:159):
  - Light: okay #047857 + white (5.48), tight #FBBF24 + #020617 (12.08), short #B91C1C + white (6.47).
  - Dark: okay #34D399, tight #FCD34D, short #F87171, all with text #020617 (10.49, 13.99, 7.29).
  - Never colour alone (WCAG 1.4.1): each chip has a word and an icon: "Okay" (tick), "Tight" (half circle), "Short" (alert). (READ, design-research.md)
- Font: Inter, static weight files via `@expo-google-fonts/inter` (variable fonts do not work in RN). Every money number uses `fontVariant: ['tabular-nums']`. Inter digits are proportional by default, so tnum must be switched on. Manrope is the backup if tnum fails on Android. Android tnum support is untested; the test ("₹1,111" over "₹8,888" on a real Android build) needs an Expo app and is NOT part of this task. (READ, design-research.md "Type direction")
- Home leads with one big number "SAFE TO SPEND TODAY ₹640" plus one reason line. Money shown as whole rupees with Indian grouping, e.g. ₹45,000, ₹18,500, ₹1,200. (READ, docs/design/wireframes.md)
- Money is whole rupees, never decimals. (READ, CLAUDE.md Code rules)
- Navigation (task 008, after audit fix): 4 bottom tabs Home, Plan, Money, History; Settings from a gear in the Home header; floating "+ Add" on Home only; Money keeps a header [+ Add] for a new bill, income or goal. (READ, design-research.md "Navigation" and "Recommendation")
- Motion: one moment only, the safe-to-spend number counting in after a change. Subtle (Reanimated or Moti), no 3D, detailed in the high-fi step. (READ, design-research.md Recommendation 6; docs/PROJECT_STATE.md Next step)
- Output rules: short English, no em dashes, tag every claim READ or INFERRED, never write "consistent with", cite a source for every fact. (READ, CLAUDE.md Workflow)

Files likely touched:
- docs/design/style-basics.md (new)
- docs/reports/009-style-basics.md (new)
- docs/tasks/009-style-basics.md (Status only)

Done means:
- docs/design/style-basics.md has exactly these 7 sections: "Colour tokens", "Status chips", "Type scale", "Money numbers", "Spacing and touch", "Components", "Open questions".
- Colour tokens: one table with token name, light hex, dark hex for at least brand, background, surface, text, text-secondary, border, okay, tight, short and their on-colours. Every text pair lists its contrast ratio, computed by a local script (no install), and all text pairs pass 4.5:1.
- Status chips: word, icon name, light and dark colours for okay, tight, short, plus the accessibilityLabel text for each.
- Type scale: Inter only, at most 6 sizes, each with size, line height, weight and where it is used (the Home safe-to-spend number is the largest).
- Money numbers: format rules (₹ prefix, Indian grouping, no decimals, tabular-nums), with 3 examples, and the Android tnum test written as a step for later.
- Spacing and touch: the 4/8/16/24/32/48 scale, 48dp minimum target, screen padding, corner radius values.
- Components: short spec for button (primary, secondary, pressed, disabled), list row, bottom sheet, tab bar, floating "+ Add", empty state. Each says which screen uses it.
- Report docs/reports/009-style-basics.md lists sources used and the script used for contrast.
- Verify with: `grep -c "^## " docs/design/style-basics.md` prints 7, and `grep -n "—" docs/design/style-basics.md docs/reports/009-style-basics.md` prints nothing.

Out of scope: any code, apps/mobile setup, installing fonts, packages or skills, the Android tnum test itself, high-fi mockups (step 5), store assets, icon and logo, changes to wireframes.md, design-research.md or PLAN.md.
Safety notes: docs only. No DB, no migrations, no engine change, no secrets, no install.
Status: accepted
