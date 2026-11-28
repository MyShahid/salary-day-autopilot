# 013 report: Tab bar, Settings gear and Shahid's real data on Home

## Summary
Home now sits in a 4-tab bar (Home, Plan, Budget, History) with placeholder Plan, Budget, History and a pushed Settings screen opened from a gear on Home. "+ Add" sits 16 above the tab bar. Home fake data is Shahid's real bills and salary with hand-worked okay, tight and short numbers. tsc and the Android export pass. READ

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ (git status)
- `git fetch origin` ran; origin/main has the 8 old web app commits. READ
- `git log -- apps/mobile/src`: last commits are task 011 (7dfb656) and task 010 (2973f16). READ
- Uncommitted before this run: docs/PLAN.md, docs/PROJECT_STATE.md, docs/design/design-research.md, docs/design/style-basics.md, and the untracked task file. The diffs are the 28 Nov "Money" to "Budget" rename and the task 011 phone check line, made when task 013 was proposed. I treated them as task prep and did not touch them. READ (git diff)
- Task Status was "approved". READ

## Files changed
- apps/mobile/src/app/_layout.tsx: root Stack screens now `(tabs)` (no header), `settings` (title "Settings"), `style-check`. READ
- apps/mobile/src/app/(tabs)/_layout.tsx: new. `Tabs` from `expo-router/js-tabs`, 4 tabs, tab bar spec, header colours from tokens. READ
- apps/mobile/src/app/(tabs)/index.tsx: Home moved with `git mv` from src/app/index.tsx. Gear button added next to the days line. Bottom padding is now `addButtonClearance` (88) without the bottom inset, since the tab bar takes it. READ
- apps/mobile/src/app/(tabs)/plan.tsx, budget.tsx, history.tsx: new placeholders (title + "Comes in a later step."). READ
- apps/mobile/src/app/settings.tsx: new placeholder, same copy. READ
- apps/mobile/src/components/AddButton.tsx: `bottom: spacing.md` (was `insets.bottom + spacing.md`), comment updated. READ
- apps/mobile/src/data/fakeHome.ts: Shahid's data, new top comment. HomeData and SetAside types unchanged. READ
- docs/tasks/013-tab-bar-settings-real-data.md: Status set to done-pending-audit. READ

## Commands run
- `npx expo export --platform android --output-dir <scratchpad>/export-013`: Exported, exit 0. READ
- `npx tsc --noEmit` (first run): 1 error, `(tabs)/_layout.tsx(57,74)`: tabBarIcon `color` is a ColorValue, not assignable to Ionicons `color`. Fixed by passing `colors.brand` / `colors.textSecondary` from `useTheme()` directly. READ
- `npx tsc --noEmit` (second run): exit 0, no output. READ
- `npx expo export --platform android --output-dir <scratchpad>/export-013b`: "android bundles (1)", Exported, exit 0. No error lines (the only grep hit was the asset name `error.png`). READ
- `grep -nE '#[0-9A-Fa-f]{3,8}'` on all changed .ts/.tsx files: no matches, exit 1. READ
- `git diff --quiet -- apps/mobile/package.json apps/mobile/package-lock.json`: unchanged. READ
- Ionicons glyph map check: `home`, `home-outline`, `calendar`, `calendar-outline`, `wallet`, `wallet-outline`, `time`, `time-outline`, `settings-outline` all exist. READ (node_modules/@expo/vector-icons/.../glyphmaps/Ionicons.json)
- Export output went to the scratchpad, not the repo. READ

## Done means
- App opens on Home with tabs Home, Plan, Budget, History in that order; each tab opens its screen. PASS for code: `tabs` array order in `(tabs)/_layout.tsx`, `index` is the first route in the group; typed routes list `/(tabs)/index`, `/plan`, `/budget`, `/history`, `/settings` (READ, .expo/types/router.d.ts). Not seen on a phone. INFERRED
- Tab bar spec: `tabBarStyle` surface fill, `borderTopWidth: 1` in `colors.border`, height `64 + insets.bottom` (react-navigation uses a numeric style height as is and adds `paddingBottom: insets.bottom`, READ BottomTabBar.js:145-149, 295-296). Icons size 24, filled/brand when focused, outline/textSecondary when not. Label `fonts.medium` 12, no textTransform. All colours from `useTheme().colors`. PASS. READ
- Accessibility: `tabBarAccessibilityLabel` is the tab name. Role "tab" and `aria-selected` on the focused tab come from react-navigation on Android (READ BottomTabItem.js:141-145). On iOS the library uses role "button" (see Found, not fixed). PASS on Android. READ
- Home has no header (`headerShown: t.name !== 'index'`). Gear: `settings-outline` 24 inside a 48 by 48 Pressable, role button, label "Settings", `surfacePressed` pressed fill plus ripple, right of the days line in a row. Link to `/settings`, a Stack screen, so it gets the back arrow. PASS for code. READ. Back arrow not seen on a phone. INFERRED
- "+ Add" only rendered in Home. `bottom: spacing.md` inside the tab scene puts it 16 above the tab bar; `right: insets.right + spacing.md`. Home bottom padding 88 clears it. PASS for code. READ. Position not seen on a phone. INFERRED
- Home order and behaviour otherwise unchanged: only the days line got wrapped in a row with the gear; Preview only row and `Link href="/style-check"` unchanged. PASS. READ (git diff)
- fakeHome.ts: okay 662 / 2,649, tight 112 / 449 with the old tight note, short 0 with banner "Short by ₹151", set-asides and decisions as listed, top comment says real bills and salary, made-up balance, hand-worked, not engine output. Types unchanged. All amounts whole and not negative (351, 5000, 1000, 662, 2649, 112, 449, 151, 0). PASS. READ
- No hex in changed files: PASS. READ (grep above)
- No new dependencies: PASS. READ
- `npx tsc --noEmit` passes: PASS. READ
- `npx expo export --platform android` finishes without errors: PASS. READ
- `git status --short` shows only listed files, the task file, the report and PROJECT_STATE.md: FAIL as worded. It also shows docs/PLAN.md, docs/design/design-research.md and docs/design/style-basics.md, which were already modified before this run (task prep, see Step 0). Every file this run changed is in the list. READ
- Manual phone check list in this report: PASS (below). READ

## Manual phone check for Shahid (Expo Go, Android)
1. App opens on Home. Tab bar shows Home, Plan, Budget, History. Home is active (filled indigo icon, indigo label).
2. Okay: "4 days to salary (30 Nov)", ₹662, "₹2,649 is left...". Set aside: Airtel ₹351 (no date), Goal: Savings ₹5,000, Emergency money ₹1,000. Paid: Bike EMI, AirFiber.
3. Tap Tight: ₹112, "₹449 is left...", the "Money is low" note.
4. Tap Short: red banner "Short by ₹151...", ₹0, set aside shows Airtel only, the "Skipped Savings and Emergency money" line.
5. Tap Plan, Budget, History: each has a header with its name and "Comes in a later step." The "+ Add" button is gone on these tabs.
6. Back on Home, tap the gear: Settings opens with a back arrow. Back returns to Home.
7. "+ Add" sits just above the tab bar on the right, not on top of it. Scroll to the bottom: the Style check link is not hidden under "+ Add".
8. "Open Style check" still opens Style check.
9. Repeat 1 to 7 in dark mode.

## Found, not fixed
- iOS: react-navigation sets tab role "button" on iOS, not "tab" (its own FIXME comment, BottomTabItem.js:140-143). Spec says role "tab". Fixing needs a custom `tabBarButton`. READ
- Placeholder screens pad 16 on all sides but do not use the left/right safe area inset when it is larger (only matters in landscape; the app is portrait only per app.json). READ for app.json, INFERRED for impact.
- `tabBarLabelStyle` uses lineHeight 16 from the overline token; the spec does not give a line height. INFERRED
- Docs that still say "Money" outside the task prep edits were not checked. INFERRED

## Could not verify
- Anything on a real device: tab look, gear back arrow, "+ Add" position, dark mode, TalkBack reading the tabs. Needs Shahid's phone check above. INFERRED
