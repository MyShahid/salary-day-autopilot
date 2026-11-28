# 013: Tab bar, Settings gear and Shahid's real data on Home
Type: implementation
Goal: Put Home inside a 4-tab bar in apps/mobile, add placeholder Plan, Budget and History tabs, and open a placeholder Settings screen from a gear on Home, and switch Home fake data to Shahid's real bills and salary, so Shahid can try both in Expo Go.

Context facts:
- Navigation decision: 4 bottom tabs Home | Plan (Next salary plan) | Budget (Bills, Incomes, Goals later as 3 segments) | History (Entry history). Settings from a gear in the Home header, not a tab. Floating "+ Add" on Home only. Tab name "Budget" (Shahid, 28 Nov, replaces "Money"). READ (docs/design/design-research.md "Navigation" option 1 and "Recommendation" 5)
- Tab bar spec. READ (docs/design/style-basics.md "Tab bar"; spec itself is marked INFERRED there):
  - surface fill, top divider in `border`, height 64 plus the bottom safe area inset.
  - Each tab: icon 24 above the label, label at overline size 12, Medium 500, no caps. At least 48 by 48.
  - Active: brand icon (filled) and brand label. Inactive: text-secondary icon (outline) and text-secondary label. Active is shown by colour and filled icon shape.
  - accessibilityRole "tab", accessibilityState `{ selected: true }` on the active tab, accessibilityLabel is the tab name.
- Floating "+ Add": 16 from the right edge and 16 above the tab bar. Home only. READ (style-basics.md "Floating + Add")
- Gear: a 24 icon inside a 48 hit box, accessibilityRole "button", accessibilityLabel "Settings", visible pressed state. READ (style-basics.md "Spacing and touch" and "Components" intro)
- Screen padding: 16 left and right, or the safe area inset if larger. Bottom padding clears the tab bar and, on Home, the floating "+ Add" (88). READ (style-basics.md "Spacing and touch")
- Icons: Ionicons via `@expo/vector-icons`, already a dependency. READ (style-basics.md Open questions 1). Suggested names (INFERRED, check they exist in the Ionicons glyph map): Home `home` / `home-outline`, Plan `calendar` / `calendar-outline`, Budget `wallet` / `wallet-outline`, History `time` / `time-outline`, gear `settings-outline`.
- Tabs import in this SDK: `import { Tabs } from 'expo-router/js-tabs'`. The old `Tabs` export from 'expo-router' is marked deprecated. READ (apps/mobile/node_modules/expo-router/build/exports.d.ts:53-55, package.json "./js-tabs" export)
- Current code. READ:
  - `apps/mobile/src/app/_layout.tsx`: root `Stack` with screens `index` (headerShown false, title Home) and `style-check` (title "Style check"). Header uses `colors.surface`, `colors.text`, `fonts.semiBold`; content uses `colors.background`. Loads Inter with the splash screen held.
  - `apps/mobile/src/app/index.tsx`: Home. ScrollView paddingTop `insets.top + spacing.md`, paddingBottom `insets.bottom + addButtonClearance`. First row is `data.daysLine` (heading) then [Salary late?] [Unpaid leave?]. Has a "Preview only" row with Okay / Tight / Short and a Link to `/style-check`. Renders `<AddButton onPress={notWired} />`.
  - `apps/mobile/src/components/AddButton.tsx`: absolute pill at `bottom: insets.bottom + spacing.md`, `right: insets.right + spacing.md`. Comment says "until the tab bar exists". Exports `addButtonClearance = 88` (56 + 16 + 16).
  - Tokens in `apps/mobile/src/theme/tokens.ts`: `spacing`, `radius`, `touchTarget` (48), `fonts`, `typeScale` (has `overline`), `moneyNumbers`. Colours from `useTheme().colors` (`surface`, `border`, `brand`, `textSecondary`, `text`, `background`, `surfacePressed` and others). No hex values in screen files.
- Placeholder copy (INFERRED, low-fi only): each placeholder screen shows its title and one body line "Comes in a later step." Plan, Budget and History show a header with their tab name. Settings shows a header "Settings" with the Stack back arrow.
- Shahid's real data for Home fake data. READ (Shahid in chat 26 Nov, saved in Claude memory "onboarding-side-income-decisions"):
  - Salary ₹30,000 on the 30th. Bike EMI ₹5,688 on the 3rd (13 left, ends Dec 2027). AirFiber ₹707 on the 16th. Airtel ₹351 every 28 days, date not known. Goal ₹5,000 a month. Buffer shown as "Emergency money", ₹1,000.
- Fake Home numbers built from that data. Hand-worked by Claude for design only, not engine output. Bank balance is made up (Shahid has not given it). INFERRED:
  - Today is 26 Nov. Cycle 30 Oct to 30 Nov. Days line: "4 days to salary (30 Nov)". Salary line: "Salary on 30 Nov refills set-asides first."
  - Paid: "Bike EMI, AirFiber" (3 Nov and 16 Nov are past).
  - Set-asides: Airtel ₹351 with no due date (date not known, so kept this cycle), "Goal: Savings" ₹5,000, "Emergency money" ₹1,000. Total ₹6,351.
  - Rule used: safe to spend = (balance minus set-asides) ÷ 4 days, rounded down.
  - Okay: balance ₹9,000. ₹2,649 left. Safe to spend ₹662. Sentence: "₹2,649 is left after bills and goals, spread over 4 days." Decisions: "Kept ₹351 for Airtel. No date yet, so it stays set aside this cycle." and "Put ₹5,000 in Savings after bills."
  - Tight: balance ₹6,800. ₹449 left. Safe to spend ₹112. Same set-asides. Keep the existing tight note. Decisions: the Airtel line and "Put ₹5,000 in Savings after bills."
  - Short: balance ₹200. Savings and Emergency money skipped, Airtel kept, short by ₹151. Banner: "Short by ₹151. Bills come first, so safe to spend is ₹0 until salary." Safe to spend ₹0, sentence "₹0 is left after bills and goals, spread over 4 days." Set-asides: Airtel only. Decisions: the Airtel line and "Skipped Savings and Emergency money this cycle so bills stay covered."
  - Comment at the top of fakeHome.ts must say: Shahid's real bills and salary, made-up balance, hand-worked numbers, not engine output.
- Wireframes draw Next salary plan, Entry history and Settings with [Back] because they were drawn as pushed screens. With tabs, Plan and History are tabs and have no back. Settings stays a pushed screen with back. INFERRED

Files likely touched:
- apps/mobile/src/app/_layout.tsx (root Stack: `(tabs)` with headerShown false, `settings`, `style-check`)
- apps/mobile/src/app/(tabs)/_layout.tsx (new, Tabs)
- apps/mobile/src/app/(tabs)/index.tsx (Home, moved with `git mv` from src/app/index.tsx, plus gear)
- apps/mobile/src/app/(tabs)/plan.tsx, budget.tsx, history.tsx (new placeholders)
- apps/mobile/src/app/settings.tsx (new placeholder)
- apps/mobile/src/components/AddButton.tsx (bottom offset now above the tab bar, comment updated)
- apps/mobile/src/data/fakeHome.ts (Shahid's data, values above)

Done means:
- App opens on Home with the tab bar showing Home, Plan, Budget, History in that order. Each tab opens its screen.
- Tab bar matches the spec above: surface fill, top border, 24 icons, label 12 Medium, filled brand icon and brand label when active, outline text-secondary when inactive. All colours from `useTheme().colors`.
- Home has no header. A gear icon button sits at the top right of the first row (next to the days line), 48 hit box, label "Settings", pressed state. Tapping it opens Settings with a back arrow.
- "+ Add" shows on Home only, 16 above the tab bar and 16 from the right. Home content still scrolls clear of it.
- Home layout and behaviour otherwise unchanged: same order, Preview only row, Link to /style-check still works.
- fakeHome.ts holds exactly the okay, tight and short values listed in Context facts, with the top comment. HomeData type unchanged. All amounts are whole rupees, none negative.
- Light and dark both use the tokens (no hex in any changed file: grep for `#[0-9A-Fa-f]{3,8}` in the changed files is empty).
- No new dependencies. package.json and package-lock.json unchanged.
- Verify with:
  - `cd apps/mobile && npx tsc --noEmit` passes.
  - `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad folder>` finishes without errors. Do not write the export into the repo.
  - `git status --short` shows only the files listed above, the task file, the report and PROJECT_STATE.md.
- Report lists the manual phone check for Shahid: his numbers show in okay, tight and short, tabs switch, gear opens Settings and back returns, Add sits above the tab bar, light and dark.

Out of scope:
- Real content for Plan, Budget, History or Settings. Budget segments. Settings rows.
- Quick add sheet, any wiring of buttons that are no-ops today.
- Any change to tokens.ts values, StatusChip.tsx, Button.tsx, ListRow.tsx, useTheme.ts, style-check.tsx, docs/design/*.
- Native tabs (`expo-router/unstable-native-tabs`), motion, high-fi styling.
- Engine, API, Clerk, DB, root workspace setup, moving the web app.

Safety notes: No DB, no migrations, no secrets, no engine change. No dependency installs. Do not run the root test suite.
Status: accepted
