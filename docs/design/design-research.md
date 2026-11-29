# Design research: skill, inspiration, colour, type, navigation

Task 008, 26 Nov. Input for design step 4 (style basics). Patterns only, never looks (PLAN section 9 step 2). READ

Tag key: READ (page) = full file fetched and read. READ (snippet) = seen in a web search result, page not opened. INFERRED = my judgement.

## Design skill

All 4 SKILL.md files were fetched raw from GitHub on 26 Nov. Nothing installed, no script run.

| Name | Author | Licence | React Native | What it adds | Risk |
|---|---|---|---|---|---|
| frontend-design | anthropics org | Apache-2.0 (skill LICENSE.txt) | No | Anti-template rules: name 4 to 6 hex colours, 1 or 2 type families, clear type scale, one purposeful motion moment | Web only ("For web designs, the hero is..."). No RN layout, touch targets or navigation |
| react-native-design | wshobson | MIT (repo LICENSE) | Yes | StyleSheet, Pressable, React Navigation typed routes, Reanimated press scale 0.97 with withSpring | Short and generic. No colour system, type scale or accessibility. Core concepts sit in references/details.md (not read) |
| ui-mobile | alinaqi | MIT (repo page) | Yes ("Mobile UI Design Skill (React Native)") | 44pt touch targets, WCAG AA contrast 4.5:1 and 3:1, accessibilityRole and Label on every control, 4/8/16/24/32/48 spacing, type scale, pressed states, skeleton loaders, 200 to 300ms motion | Long (about 19.6 KB). iOS colours hardcoded (#007AFF). Repo renamed to alinaqi/maggy, 73 skills plus install.sh: take only this one file |
| mobile-app-design | awesome-skills org | "MIT" claimed in text, no LICENSE file | Yes (high level) | 44pt iOS and 48dp Android targets, 16pt body minimum, contrast ratios, platform back and tab rules | One commit, 94 stars, self-scored 10/10, links runnable scripts, filler "2026 trends". Licence not backed |

Sources (READ, page):
- https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md
- https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/LICENSE.txt
- https://raw.githubusercontent.com/wshobson/agents/main/plugins/ui-design/skills/react-native-design/SKILL.md
- https://raw.githubusercontent.com/alinaqi/claude-bootstrap/main/skills/ui-mobile/SKILL.md
- https://raw.githubusercontent.com/awesome-skills/mobile-app-design/main/SKILL.md

Pick: combine 2. INFERRED
1. ui-mobile as the main rulebook: it is the only one with concrete RN accessibility, spacing and touch rules. Override its iOS hex values with our palette and use 48dp targets on Android (Android first).
2. frontend-design as a short check against the generic "AI look", for colour and type choices only. It is Anthropic's own and Apache-2.0.
Skip react-native-design (too thin) and mobile-app-design (unclear licence, low trust).

## Inspiration apps

10 apps, 3 of them money apps. Each row is one pattern to copy, not a look.

| App | Category | Pattern to copy | Helps screen | Source |
|---|---|---|---|---|
| Copilot Money | Money | Apple Design Award finalist 2024 (READ, snippet). One calm hero number with detail below it, no chart wall (INFERRED) | Home | https://foxdata.com/ru/app-marketing-analytics/1447330651/as/US/copilot-track-budget-money , https://apps.apple.com/us/app/id1447330651 |
| Monzo | Money | One warm brand colour ("hot coral" stands for warmth and empathy) used sparingly, user picks a colour per category (READ, snippet) | Settings, Bills type chips | https://monzo.com/blog/weve-had-a-little-makeover |
| CRED | Money, India | Indian fintech with its own named design system (NeoPOP), open-sourced for iOS, Android, Flutter, Web (READ, snippet). Pattern: bold dark mode as a first-class theme, not an afterthought (INFERRED) | Dark mode, all screens | https://cred.club/neopop |
| Headspace | Health | Signature orange kept, supporting palette added with more attention to contrast; friendly abstract illustration instead of stock images (READ, snippet) | Onboarding, empty states | https://www.itsnicethat.com/articles/italic-studio-headspace-graphic-design-project-250424 |
| Duolingo | Education | Empty states always prompt an action or explain why you cannot act (READ, snippet). Milestone motion where "timing is everything" (READ, snippet) | Goals empty state, Salary received goal prompt | https://blog.duolingo.com/streak-milestone-design-animation |
| Airbnb | Travel | Moved Android from a left drawer to a bottom bar to match iOS; most used destinations sit on that bar (READ, snippet) | App navigation | https://design.google/library/airbnb-invites-you-in |
| Citymapper | Travel | One labelled main action ("Get me somewhere") plus fixed shortcuts like "Get me home" (READ, snippet) | Home "+ Add" and Quick add hints | https://econsultancy.com/six-features-to-appreciate-about-citymappers-ux/ |
| Things 3 | Productivity | Two Apple Design Awards, 2009 and 2017 (READ, snippet). Lots of white space, one accent colour, lists that read in plain words (INFERRED) | Bills, Incomes, Entry history | https://apps.apple.com/us/story/id1390028519 |
| Flo | Health | Home screen built around "where you are in your cycle" plus a prediction of what comes next (READ, snippet). Same shape as "18 days to salary" (INFERRED) | Home top line, Next salary plan | https://medium.com/flo-health/how-we-evolved-and-enriched-the-main-screen-of-the-flo-app-part-1-stories-cee6f4035e5 |
| Zomato | Food, India | In-house design system (Sushi) built to de-clutter small screens from reusable parts (READ, snippet) | Component set for step 4 | https://medium.com/zomato-technology/zomatos-new-sushi-design-system-d7f4f98664c5 |

Galleries for browsing (READ, snippet): https://www.designrush.com/best-designs/apps/android-and-ios and https://www.androidauthority.com/best-looking-android-app-designs-2026-3673845

## Colour direction

Rules that apply to every option:
- Status never by colour alone. WCAG 1.4.1: colour must not be the only visual means (READ, snippet, https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html). Each status chip has a word and an icon: "Okay" (tick), "Tight" (half circle), "Short" (alert). INFERRED
- Status colours stay as today's web app in light mode: okay #047857 + white, tight #FBBF24 + dark text, short #B91C1C + white (READ, src/app/page.tsx:15-19 via task file). Dark mode uses lighter tints with dark text: okay #34D399, tight #FCD34D, short #F87171, text #020617. INFERRED
- Dark background #121212, not pure black (READ, snippet, Material dark theme, https://m2.material.io/design/color/dark-theme). Avoid saturated colours on dark surfaces (same source).
- Contrast ratios below were computed with the WCAG formula in a local script. READ (script output)

| Pair | Ratio |
|---|---|
| okay #047857 / white | 5.48 |
| tight #FBBF24 / #020617 | 12.08 |
| short #B91C1C / white | 6.47 |
| okay dark #34D399 / #020617 | 10.49 |
| tight dark #FCD34D / #020617 | 13.99 |
| short dark #F87171 / #020617 | 7.29 |

All pass 4.5:1 for body text. READ (script output)

Option A: Deep indigo
- Brand #3730A3 (on white 9.93:1). Dark mode brand tint #A5B4FC (on #121212 9.40:1). READ (script output)
- Neutrals: text #0F172A on #F8FAFC (17.06:1), secondary #475569 on white (7.58:1). Dark: text #E2E8F0 on #121212 (15.20:1), secondary #94A3B8 (7.31:1). READ (script output)
- Feel: calm and trustworthy, far from all 3 status colours in hue. INFERRED

Option B: Bank blue
- Brand #1D4ED8 (on white 6.70:1). Dark tint #93C5FD (on #121212 10.39:1). READ (script output)
- Neutrals: same slate set as A. INFERRED
- Feel: safe and familiar, but many Indian bank and UPI apps use blue, so less distinct. INFERRED

Option C: Plum violet
- Brand #6D28D9 (on white 7.10:1). Dark tint #C4B5FD (on #121212 10.15:1). READ (script output)
- Neutrals: same slate set as A. INFERRED
- Feel: modern and young, stands out in a store list. Close to some AI-app looks that frontend-design warns about. INFERRED

None of A, B, C is red, amber or green. READ (hex values above)

## Type direction

React Native sets tabular figures with the `fontVariant` style prop, value `['tabular-nums']` (READ, snippet, https://reactnative.dev/docs/text-style-props). Android support of this value is not confirmed. INFERRED, check in step 4.

| Font | Tabular figures | Expo | Source |
|---|---|---|---|
| Inter | Yes, `tnum` listed among its OpenType features (READ, snippet). Default digits are proportional, so `tnum` must be switched on (READ, snippet) | `@expo-google-fonts/inter` (READ, snippet) | https://rsms.me/inter/ , https://docs.expo.dev/develop/user-interface/fonts |
| Manrope | Yes, "Tabular Figures" listed in its OpenType features (READ, snippet, third-party repo) | Google Font, so `@expo-google-fonts/manrope` is expected (INFERRED) | https://github.com/smagdali/manrope , https://fontsource.org/fonts/manrope/about |

- Variable fonts do not work in React Native, load each weight as a static file (READ, snippet, third-party, https://www.nativewind.dev/docs/guides/custom-fonts).
- Risk: the Google Fonts static builds may drop `tnum`. Test one screen with "₹1,111" over "₹8,888" before step 4 locks the font. INFERRED
- Inter is neutral and very readable at small sizes; Manrope is rounder and warmer for big money numbers. INFERRED

## Navigation

Facts:
- Android bottom navigation bar holds 3 to 5 destinations of equal importance (READ, snippet, https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns).
- Apple: use the minimum number of tabs needed; avoid more than 6 (READ, snippet, https://developer.apple.com/design/human-interface-guidelines/tab-bars).
- Expo Router has JS tabs (React Navigation bottom tabs), native tabs and headless custom tabs (READ, snippet, https://docs.expo.dev/router/advanced/tabs and https://docs.expo.dev/router/advanced/native-tabs/).
- Airbnb chose a bottom bar on both platforms (READ, snippet, Inspiration apps above).

Options for our screens (Home, Bills, Incomes, Goals, Next salary plan, Entry history, Settings):
1. Bottom tabs, 4 tabs. INFERRED, recommended
   - Home | Plan (Next salary plan) | Budget (Bills, Incomes, Goals as 3 segments on one screen) | History (Entry history).
   - Settings from a gear in the Home header. Delete account inside Settings.
   - Quick add: the "+ Add" button on Home stays as drawn in wireframes, shown as a floating button above the tab bar on Home only. It opens the Quick add sheet. Budget keeps the header [+ Add] for a new bill, income or goal, so one screen never shows two "+ Add" buttons.
2. Bottom tabs, 5 tabs with a centre "+" tab. More taps visible, but a fake tab that opens a sheet breaks the "equal importance" rule above. INFERRED
3. Drawer menu. Android docs call it less ideal on compact screens (READ, snippet, same Android URL). Rejected. INFERRED

## Recommendation

1. Skill: ui-mobile as the rulebook plus frontend-design as an anti-generic check. INFERRED
2. Palette: Option A, Deep indigo #3730A3 (dark tint #A5B4FC), slate neutrals, #121212 dark background. INFERRED
3. Status: keep today's okay, tight, short colours, always with a word and an icon. READ (WCAG 1.4.1)
4. Font: Inter with `fontVariant: ['tabular-nums']` on every money number; Manrope as backup if `tnum` fails on Android. INFERRED
5. Navigation: 4 bottom tabs (Home, Plan, Budget, History), Settings from the Home header, floating "+ Add" on Home only. INFERRED
6. Motion: one moment only, the safe-to-spend number counting in after a change. INFERRED

## Open questions

1. Shahid: Option A indigo, B blue or C violet? INFERRED
2. Shahid: is "Money" a clear tab name, or "Bills" with Incomes and Goals inside? Answered 28 Nov: the tab is called "Budget" (Shahid). READ
3. Does `fontVariant: ['tabular-nums']` work on Android with the Expo Inter static files? Test in step 4. INFERRED
4. ui-mobile licence: repo page says MIT, but the file has no licence header. Fine to copy the one file? INFERRED
5. Settings from a header gear means 5 screens are off the tab bar. Is that easy enough to find for first users? INFERRED
