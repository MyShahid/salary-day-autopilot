# Spendura style basics

Design step 4 (PLAN section 9). The one style sheet for the high-fi mockups (step 5) and later apps/mobile code. Built from the task 008 picks: palette A Deep indigo, Inter, ui-mobile rules with Spendura overrides. READ (docs/tasks/009-style-basics.md, docs/design/design-research.md, .claude/skills/ui-mobile/SKILL.md)

Tags: READ means checked in a named source. INFERRED means a design choice made in this task, not yet checked on a device.

## Colour tokens

One brand colour (Berry plum, picked by Shahid 28 Nov in task 016, replaces indigo), plum-tinted neutrals, three status colours (unchanged). Light and dark mode, user can pick in Settings. READ (PLAN section 9 step 4; docs/PLAN.md:85)

| Token | Light | Dark | Use |
|---|---|---|---|
| brand | #8A2B5E | #F0A6CB | Primary button fill, active tab, links, FAB |
| on-brand | #FFFFFF | #2A0D1D | Text and icons on brand |
| brand-pressed | #6E1F4A | #F6C6DE | Primary button pressed fill |
| brand-soft | #F6E7EF | #3A1F2E | Secondary button fill, selected type button |
| brand-soft-pressed | #ECD0DF | #4A2839 | Secondary button pressed fill |
| background | #FAF7F9 | #141012 | Screen background |
| surface | #FFFFFF | #1F191C | Cards, list groups, sheets, tab bar |
| surface-pressed | #F3ECF0 | #2A2226 | List row pressed |
| text | #1C1519 | #F2E9EE | Main text, money numbers |
| text-secondary | #6B5D65 | #B19FA9 | Reason lines, due dates, inactive tabs, labels |
| border | #ECDFE6 | #33272D | Dividers only (decorative, no contrast rule) |
| border-strong | #8A7A83 | #7D6C75 | Input outlines, sheet grab handle (UI, 3:1) |
| okay | #047857 | #34D399 | Okay chip fill |
| on-okay | #FFFFFF | #020617 | Text and icon on okay |
| tight | #FBBF24 | #FCD34D | Tight chip fill |
| on-tight | #020617 | #020617 | Text and icon on tight |
| short | #B91C1C | #F87171 | Short chip fill, short banner, error text |
| on-short | #FFFFFF | #020617 | Text and icon on short |
| scrim | #000000 at 50% | #000000 at 60% | Behind a bottom sheet |

Brand, neutrals and status hex values come from task 008. READ (design-research.md "Colour direction"). on-brand dark, brand-pressed, brand-soft, brand-soft-pressed, surface, surface-pressed, border, border-strong and scrim are picked in this task. INFERRED

Dark rules: background #141012 (was #121212), not pure black. No saturated colours on dark surfaces, so dark mode uses the light tints. READ (design-research.md)

### Contrast ratios

Berry plum ratios recomputed 28 Nov (task 016) with the same WCAG 2.1 formula. Every ratio below was computed by a local Node script (WCAG 2.1 formula, no install). Text needs 4.5:1, UI parts need 3:1. All pass. READ (script output, see docs/reports/009-style-basics.md)

| Pair | Light | Dark |
|---|---|---|
| text on background | 16.86:1 | 15.88:1 |
| text on surface | 17.94:1 | 14.55:1 |
| text on surface-pressed | 15.43:1 | 13.03:1 |
| text-secondary on background | 5.84:1 | 7.55:1 |
| text-secondary on surface | 6.22:1 | 6.92:1 |
| text-secondary on surface-pressed | 5.35:1 | 6.20:1 |
| text-secondary on brand-soft | 5.21:1 | 5.94:1 |
| brand text on background | 7.63:1 | 9.91:1 |
| brand text on surface | 8.11:1 | 9.08:1 |
| brand text on brand-soft | 6.80:1 | 7.79:1 |
| brand text on brand-soft-pressed | 5.66:1 | 6.66:1 |
| on-brand on brand | 8.11:1 | 9.39:1 |
| on-brand on brand-pressed | 10.73:1 | 11.97:1 |
| on-okay on okay | 5.48:1 | 10.49:1 |
| on-tight on tight | 12.08:1 | 13.99:1 |
| on-short on short | 6.47:1 | 7.29:1 |
| short text on surface (errors) | 6.47:1 | 6.25:1 |
| border-strong on surface (UI) | 4.04:1 | 3.52:1 |
| border-strong on background (UI) | 4.55:1 | 3.94:1 |

The border token is for dividers only (1.23:1 light, 1.61:1 dark). Never use it for an input outline or a button edge. INFERRED

## Status chips

The engine gives one status per plan: "okay", "tight" or "short". READ (src/lib/engine/types.ts:159)

Never colour alone (WCAG 1.4.1). Each chip shows a word and an icon. READ (design-research.md)

| Status | Word | Icon (Ionicons name) | Light fill / text | Dark fill / text | accessibilityLabel |
|---|---|---|---|---|---|
| okay | Okay | checkmark-circle | #047857 / #FFFFFF | #34D399 / #020617 | "Status: okay. You are on track until salary." |
| tight | Tight | contrast | #FBBF24 / #020617 | #FCD34D / #020617 | "Status: tight. Money is low until salary, spend carefully." |
| short | Short | alert-circle | #B91C1C / #FFFFFF | #F87171 / #020617 | "Status: short. Bills are more than your money until salary." |

- Icon meanings (tick, half circle, alert) are READ (design-research.md). Ionicons names are INFERRED; `contrast` is the Ionicons half-filled circle. Confirm names when the icon set is picked (see Open questions).
- Chip shape: pill (radius full), height 28, padding 4 by 12, icon 16, gap 4, word in the "label" style (14/20, SemiBold). INFERRED
- The chip is not a button. accessibilityRole "text", one label for icon and word together, the icon itself has no label. INFERRED
- The chip sits on Home next to the safe-to-spend number. The short state also shows the short banner text from the wireframe. READ (wireframes.md Home notes)
- The chip fill does not need 3:1 against the surface because the word carries the meaning. The tight fill on white is only 1.67:1. INFERRED

## Type scale

Inter only, static weight files from `@expo-google-fonts/inter` (variable fonts do not work in React Native). READ (design-research.md "Type direction"). Manrope is the backup only if tabular figures fail on Android. READ (same)

Weights used: Regular 400, Medium 500, SemiBold 600, Bold 700. Each weight is its own fontFamily (for example `Inter_600SemiBold`), because Android does not pick a static file from fontWeight. INFERRED

| Style | Size | Line height | Weight | Used for |
|---|---|---|---|---|
| display | 48 | 56 | Bold 700 | Home "SAFE TO SPEND TODAY" number. Largest on any screen. Next salary plan per-day number |
| title | 24 | 32 | SemiBold 600 | Screen titles (Bills, Incomes, Goals, Settings), onboarding questions, sheet titles |
| heading | 18 | 24 | SemiBold 600 | Card headers, amounts on the right of list rows, "18 days to salary" |
| body | 16 | 24 | Regular 400 | Reason line under the big number, decision lines, list row titles, inputs. Buttons use body at SemiBold 600 |
| label | 14 | 20 | Medium 500 | Due dates, list row second lines, chip words (SemiBold 600), input labels, errors |
| overline | 12 | 16 | SemiBold 600 | Section names in caps ("SAFE TO SPEND TODAY", "SET ASIDE, LEFT AFTER BILLS"), letterSpacing 0.8. Also tab labels at Medium 500, no caps |

- 6 sizes. 12 is the smallest text anywhere. READ (ui-mobile "Text smaller than 12pt" anti-pattern)
- allowFontScaling stays on. Layouts use minHeight, never fixed heights, so large system text does not clip. READ (ui-mobile Dynamic Type and Common Mistakes)
- If the display number does not fit at large font scale, cap it with maxFontSizeMultiplier 1.3 on that one Text. INFERRED

## Money numbers

Money is whole rupees, never decimals. READ (CLAUDE.md Code rules)

Rules:
1. ₹ prefix, no space: ₹640. READ (wireframes.md)
2. Indian grouping: last 3 digits, then groups of 2: ₹1,25,000. Grouping style READ (wireframes.md examples ₹45,000, ₹18,500); the lakh example is INFERRED.
3. No decimals, no ".00", ever. READ (CLAUDE.md)
4. No minus sign. A negative state is said in words: "Short by ₹2,300". READ (wireframes.md Home notes, short banner). The no-minus rule is INFERRED.
5. Every money Text uses `fontVariant: ['tabular-nums']` so digits keep the same width and numbers do not jump when they change. READ (design-research.md)
6. Money is always in the text colour (or on-colour on a fill), never green or red by itself. INFERRED
7. Screen readers: the accessibilityLabel says the amount in words of rupees, for example "Safe to spend today, 640 rupees". INFERRED

Examples:

| Value (Int) | Shown |
|---|---|
| 640 | ₹640 |
| 18500 | ₹18,500 |
| 125000 | ₹1,25,000 |

Android tabular-nums test (later, task 010, NOT this task). READ (design-research.md, PROJECT_STATE.md Next step):
1. In the Expo app, render "₹1,111" on one line and "₹8,888" right under it, both in display style (48, Inter Bold) with `fontVariant: ['tabular-nums']`.
2. Open it on a real Android phone (Expo Go) and take a screenshot.
3. PASS if the right edges line up and each digit takes the same width. FAIL if "₹1,111" is visibly narrower.
4. Repeat at body size (16, Inter Regular).
5. On FAIL: try Manrope with the same test. If both fail, record it in a report and ask Shahid.

## Spacing and touch

Spacing scale (dp): READ (ui-mobile Spacing System)

| Token | Value | Use |
|---|---|---|
| xs | 4 | Icon to text in a chip, tight gaps |
| sm | 8 | Gap between label and input, between buttons in a row |
| md | 16 | Screen side padding, list row side padding, card padding |
| lg | 24 | Gap between Home sections, sheet padding |
| xl | 32 | Top gap above the big number |
| 2xl | 48 | Empty state top gap |

Touch:
- Every tappable thing is at least 48 by 48 dp (Android first, not 44). READ (ui-mobile Spendura overrides)
- A small icon (gear, [x] close) keeps a 24 icon inside a 48 hit box. INFERRED
- Every control has accessibilityRole and accessibilityLabel. Icon-only buttons must have a label, for example "Settings" for the gear and "Close" for [x]. READ (ui-mobile rule 4)

Screen padding: 16 left and right, or the safe area inset if larger. 16 top below the header. Bottom padding clears the tab bar and, on Home, the floating "+ Add" (88). READ for 16 side padding (ui-mobile Safe Areas); the rest INFERRED.

Corner radius: INFERRED. radius-md and radius-lg sit within the ui-mobile ranges (iOS 10 to 14, Android 12 to 28); radius-sm 8 is a little smaller, for small inputs. Ranges READ (ui-mobile Design Language)

| Token | Value | Use |
|---|---|---|
| radius-sm | 8 | Inputs, type buttons in Quick add |
| radius-md | 12 | Buttons, cards, list groups |
| radius-lg | 20 | Bottom sheet top corners |
| radius-full | 999 | Status chips, floating "+ Add" |

Motion: one moment only, the safe-to-spend number counting in after a change, 200 to 300 ms, details in the high-fi step. No press-scale animation on cards. READ (ui-mobile overrides; design-research.md Recommendation 6)

## Components

Every Pressable has a visible pressed state, a 48 dp minimum, accessibilityRole and accessibilityLabel. READ (ui-mobile rules 1, 4, 5). On Android also use `android_ripple` with the pressed colour. INFERRED

### Button
- Primary: fill brand, text on-brand, body SemiBold, minHeight 48, padding 12 by 24, radius-md. Pressed: fill brand-pressed. Used for: Onboarding Next, Save in Quick add, Save in Bills, Incomes and Goals edit, "Yes, add ₹2,000" in the Salary received goal prompt, "Update my plan" in the Salary late and Unpaid leave sheets. READ for screens (wireframes.md); spec INFERRED.
- Secondary: fill brand-soft, text brand, same size. Never transparent without a border. Pressed: fill brand-soft-pressed. Used for: "No" in the goal prompt, [See plan] and [See all] on Home, [Salary late?] and [Unpaid leave?] on Home, the type buttons in Quick add (selected one uses primary). READ for screens (wireframes.md); "never transparent" READ (ui-mobile rule 3); spec INFERRED.
- Disabled (both): 40% opacity, no press, accessibilityState `{ disabled: true }`, and a reason line in label style under it when the reason is not obvious, for example "Adding needs a connection." READ for offline copy (wireframes.md Quick add notes); spec INFERRED. WCAG does not require contrast for disabled controls. INFERRED
- Primary amount on a Save button uses tabular-nums: "Save ₹450". READ (wireframes.md Quick add)

### List row
- surface fill, minHeight 56, padding 12 by 16. Left: title (body, text) and an optional second line (label, text-secondary, for example "due 15 Nov"). Right: amount (heading, text, tabular-nums) and a chevron if it opens an edit screen.
- Divider: 1 px border, inset 16 from the left. Rows sit in a list group with radius-md.
- Pressed: fill surface-pressed. accessibilityLabel reads the row as one sentence, for example "Electricity, 1,200 rupees, due 15 November".
- Used for: Home set-aside list, Bills, Incomes, Goals, Entry history (with an [x] delete icon button, 48 hit box, label "Delete entry"), Settings.
- Screens READ (wireframes.md); spec INFERRED.

### Bottom sheet
- surface fill, radius-lg on top corners, padding 24, grab handle 32 by 4 in border-strong, centred, 8 from the top. scrim behind it.
- Header row: title (title style) and a close icon button [x] (48 hit box, label "Close").
- Main action is a full-width primary button at the bottom, above the keyboard when it is open.
- Back gesture and tapping the scrim close it. accessibilityViewIsModal on iOS. INFERRED
- Used for: Quick add sheet, Salary received goal prompt, Salary late sheet, Unpaid leave sheet. READ (wireframes.md, each has a [x] header)

### Tab bar
- 4 tabs: Home, Plan, Budget, History. Settings is a gear icon button in the Home header, not a tab. READ (design-research.md "Navigation")
- surface fill, top divider in border, height 64 plus the bottom safe area inset.
- Each tab: icon 24 above the label (overline size 12, Medium 500), at least 48 by 48. Active: brand icon (filled) and brand label. Inactive: text-secondary icon (outline) and text-secondary label. Active is shown by colour and filled icon shape, so it is not colour alone.
- accessibilityRole "tab", accessibilityState `{ selected: true }` on the active tab, accessibilityLabel is the tab name.
- Spec INFERRED.

### Floating "+ Add"
- Home only. Budget keeps a header [+ Add] button (secondary, 48 hit box) for a new bill, income or goal. READ (design-research.md "Navigation" and "Recommendation")
- Extended pill: brand fill, on-brand icon (add, 24) and word "Add" in body SemiBold, height 56, padding 0 by 24, radius-full. 16 from the right edge and 16 above the tab bar. Android elevation 6, iOS soft shadow. INFERRED
- Pressed: fill brand-pressed. Disabled when offline (wireframes.md Home notes, READ).
- accessibilityRole "button", accessibilityLabel "Add an entry". Opens the Quick add sheet. READ (wireframes.md Quick add title "Add an entry")

### Empty state
- Centred in the list area, 48 from the top. Icon 48 in text-secondary, message in body (text), then one action button (secondary) if there is something to add.
- The icon is decorative (no label). The message is the only thing read.
- Used for, with copy READ from wireframes.md:
  - Bills: "No bills yet. Add rent, EMIs and bills so we keep money for them." and [+ Add]
  - Incomes: "Only your salary so far." and [+ Add]
  - Goals: "No goals yet. Add one to save a little each cycle." and [+ Add]
  - Entry history: "No entries this cycle. Tap + Add on Home." (no button)
- Layout spec INFERRED.

## Open questions

1. Icon set: DONE in task 010. Ionicons via `@expo/vector-icons` (added as its own dependency). READ (docs/reports/010-expo-app-style-check.md)
2. Money formatting code: DONE in task 010. Hermes Intl PASS on Android: `Intl.NumberFormat('en-IN')` gives 1,25,000 and `DateTimeFormat('en-IN', timeZone Asia/Kolkata)` works. No custom formatter needed. READ (docs/reports/010-expo-app-style-check.md)
3. Android tabular-nums: DONE in task 010. Inter tabular-nums PASS at 48 Bold and 16 Regular, so Inter stays and Manrope is not needed. READ (docs/reports/010-expo-app-style-check.md)
4. Delete account and other destructive actions: should the confirm button use the short colour (fill short, text on-short, 6.47:1 light)? Not specified in this task. INFERRED
5. Dark mode setting: follow the phone by default with a Light / Dark / System choice in Settings? PLAN only says "dark mode". READ (docs/PLAN.md:85); the three-way choice is INFERRED.
6. Inferred tokens (surface #1E1E1E, brand-soft, pressed colours, radius values) are picked by this task without a device check. Review them on a real phone in the high-fi step.
