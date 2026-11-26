# 011: First Home screen with fake data in apps/mobile
Type: implementation
Goal: Build the Home screen from the wireframe in apps/mobile, using fake data and the task 009 style tokens. The Style check screen moves to its own route. Shahid then reviews Home in Expo Go in the okay, tight and short states.

Context facts:
- This is the rest of the old PROJECT_STATE Next step 2: "first Home screen with fake data in apps/mobile. No engine, API, Clerk or DB yet." READ (docs/PROJECT_STATE.md Next step 2)
- After this come design steps 5 and 6: high-fi Home and Onboarding, then a clickable prototype tested with 5 friends. READ (docs/PLAN.md section 9; PROJECT_STATE Next step 3)
- The app already exists (task 010): Expo SDK 58, expo-router ~58.0.32, react-native 0.88.1, TypeScript. Routes are in `apps/mobile/src/app/` (not `app/`). The `@/` import alias points to `src/`. Deps already installed: `@expo/vector-icons` (Ionicons), `@expo-google-fonts/inter`, expo-font, expo-splash-screen, expo-status-bar, react-native-safe-area-context ~5.11.1, react-native-screens. READ (docs/reports/010-expo-app-style-check.md; apps/mobile/package.json; src/app/_layout.tsx)
- Existing code to reuse, do not change its values. READ (grep of apps/mobile/src):
  - `src/theme/tokens.ts` exports `ColorTokens`, `lightColors`, `darkColors`, `spacing` (xs 4, sm 8, md 16, lg 24, xl 32, 2xl 48), `radius` (sm 8, md 12, lg 20, full 999), `touchTarget` (48), `fonts` (Inter family names), `typeScale` (display, title, heading, body, label, overline), `moneyNumbers` (`{ fontVariant: ['tabular-nums'] }`).
  - `src/theme/useTheme.ts` exports `useTheme()` which returns `{ scheme, colors }` from `useColorScheme()`.
  - `src/components/StatusChip.tsx` exports `Status` (`'okay' | 'tight' | 'short'`) and `StatusChip({ status })`.
  - `src/app/_layout.tsx` loads the 4 Inter weights, holds the splash until they load, and has a themed Stack with `<Stack.Screen name="index" options={{ title: 'Style check' }} />`.
  - `src/app/index.tsx` is the Style check screen (`export default function StyleCheck`).
- Home wireframe, top to bottom. READ (docs/design/wireframes.md "Home"):
  ```
  18 days to salary (1 Dec)
  [Salary late?] [Unpaid leave?]
  Added ₹2,000 to Trip to Goa. [Not saved? Undo]
  SAFE TO SPEND TODAY
  ₹640
  ₹11,520 is left after bills and goals, spread over 18 days.
  SET ASIDE, LEFT AFTER BILLS
  Electricity  ₹1,200   due 15 Nov
  Phone        ₹399     due 20 Nov
  Goal: Trip   ₹2,000
  Buffer       ₹1,000
  Paid: Rent, EMI, Internet
  WHAT I DID AND WHY
  - Kept ₹1,200 for electricity, due before salary.
  - Put ₹2,000 in Trip after bills.
  [See all]
  Salary on 1 Dec refills set-asides first.   [See plan]
  [ + Add ]
  ```
- Home notes. READ (wireframes.md "Home" notes):
  - Short state shows a banner on top: "Short by ₹2,300. Bills come first, so safe to spend is ₹0 until salary."
  - The "Added ₹2,000 to Trip to Goa. [Not saved? Undo]" line shows only on salary day. It is NOT in this task.
  - Offline line "Last updated 9:40 am. Offline." is NOT in this task.
- Tight state has no copy in the wireframes. Shahid (26 Nov) asked Claude to write it. Fake tight state, all INFERRED:
  - Safe to spend ₹120, with the tight chip. Sentence: "₹2,160 is left after bills and goals, spread over 18 days."
  - No banner (the banner is only for short). Instead one note line under the sentence, body style, text-secondary: "Money is low until salary. Small spends add up, so go slow."
  - Set-aside group: Electricity ₹1,200 due 15 Nov, Phone ₹399 due 20 Nov, Buffer ₹1,000. No goal row.
  - Decision lines: "Kept ₹1,200 for electricity, due before salary." and "Skipped Trip this cycle so bills stay covered."
  - Salary line stays: "Salary on 1 Dec refills set-asides first."
- The status chip sits on Home next to the safe-to-spend number. READ (docs/design/style-basics.md "Status chips")
- Money rules. READ (style-basics.md "Money numbers"):
  - ₹ prefix with no space, Indian grouping (₹1,25,000), no decimals, no minus sign. A negative amount is said in words ("Short by ₹2,300").
  - Every money Text uses `moneyNumbers` (tabular-nums).
  - Money is in the text colour (or on-colour on a fill), never green or red by itself.
  - accessibilityLabel gives the amount in rupees, for example "Safe to spend today, 640 rupees".
  - Hermes `Intl.NumberFormat('en-IN').format(125000)` gave "1,25,000" on Shahid's Android phone. READ (PROJECT_STATE Done log, 26 Nov)
- Type use. INFERRED from style-basics.md "Type scale", except where marked:
  - "18 days to salary (1 Dec)": heading.
  - Section labels ("SAFE TO SPEND TODAY", "SET ASIDE, LEFT AFTER BILLS", "WHAT I DID AND WHY"): overline, text-secondary.
  - ₹640: display. READ (style-basics.md: display 48/56 Bold is for the big number)
  - Sentence under the number, "Paid:" line, decision lines, salary line: body. "Paid:" line in text-secondary.
- Spacing. READ (style-basics.md "Spacing and touch"): side padding 16 (or the safe area inset if larger). lg 24 between Home sections. xl 32 above the big number. Bottom padding 88 so the floating Add does not cover content.
- Button spec. Spec INFERRED, screens READ (style-basics.md "Components > Button"):
  - Secondary: fill brand-soft, text brand, body SemiBold, minHeight 48, padding 12 by 24, radius-md. Pressed: fill brand-soft-pressed. Used on Home for [Salary late?], [Unpaid leave?], [See all], [See plan].
  - Every Pressable has a visible pressed state, minHeight 48, accessibilityRole and accessibilityLabel. On Android also `android_ripple` with the pressed colour.
- List row spec. Spec INFERRED, screens READ (style-basics.md "Components > List row"):
  - surface fill, minHeight 56, padding 12 by 16. Left: title (body, text) and an optional second line (label, text-secondary, for example "due 15 Nov"). Right: amount (heading, text, tabular-nums).
  - Divider: 1 px in border, inset 16 from the left. Rows sit in a group with radius-md.
  - On Home the rows do not open anything, so no chevron and no Pressable.
  - accessibilityLabel reads the row as one sentence, for example "Electricity, 1,200 rupees, due 15 November".
- Floating "+ Add" spec. Spec INFERRED (style-basics.md "Components > Floating + Add"):
  - Extended pill: brand fill, on-brand Ionicons `add` 24 and the word "Add" in body SemiBold, height 56, padding 0 by 24, radius-full. 16 from the right edge, 16 above the bottom safe area (no tab bar yet). Android elevation 6, iOS soft shadow. Pressed: fill brand-pressed.
  - accessibilityRole "button", accessibilityLabel "Add an entry".
- Navigation plan: 4 bottom tabs (Home, Plan, Money, History), Settings from a gear in the Home header. READ (style-basics.md "Tab bar"; design-research.md "Navigation"). Tabs and the gear are the next task, NOT this one.
- Root tsconfig.json already excludes "apps", so root `npm run typecheck` ignores apps/mobile. READ (git diff of task 010)

Files likely touched:
- apps/mobile/src/lib/money.ts (new: `formatRupees(amount: number): string`, uses `Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })` with a ₹ prefix; `rupeesLabel(amount)` gives "640 rupees")
- apps/mobile/src/data/fakeHome.ts (new: a local `HomeData` type plus 3 fake objects, okay / tight / short, holding the wireframe values above; short state: safe to spend ₹0, banner amount 2300)
- apps/mobile/src/components/Button.tsx (new: secondary variant only)
- apps/mobile/src/components/ListRow.tsx (new)
- apps/mobile/src/components/AddButton.tsx (new: floating "+ Add")
- apps/mobile/src/app/index.tsx (becomes Home)
- apps/mobile/src/app/style-check.tsx (the current Style check screen moved here unchanged except the function name if needed)
- apps/mobile/src/app/_layout.tsx (Home route with no Stack header, using the safe area top inset instead; style-check route titled "Style check")
- docs/reports/011-home-screen-fake-data.md

Done means:
- Home shows, top to bottom: the days-to-salary line; [Salary late?] and [Unpaid leave?]; in short state, the short banner; the "SAFE TO SPEND TODAY" label; the big number with the StatusChip next to it; the sentence under it; the set-aside group (Electricity, Phone, Goal: Trip, Buffer) with amounts and due dates; the "Paid:" line; the 2 decision lines and [See all]; the salary line and [See plan]; the floating "+ Add". All values come from fakeHome.ts, not typed into index.tsx.
- The screen scrolls, and the last line is not hidden behind the floating Add.
- At the very bottom of the scroll is a row marked "Preview only" with 3 secondary buttons (Okay, Tight, Short) that switch the fake state, plus a text link to the Style check route. The report notes that this row is removed in the high-fi step.
- Buttons and the Add button do nothing on press except show the pressed state (onPress is a no-op). The report lists them as not wired.
- Every money amount goes through `formatRupees`, uses `moneyNumbers`, and has a rupees accessibilityLabel. No minus sign appears in any state.
- Every Text uses a `typeScale` style (Inter). Colours come only from `useTheme().colors`, with no hex literals in the new screen or component files.
- Light and dark both work (follows the phone).
- No new dependency. package.json and package-lock.json unchanged.
- Verify with:
  - `cd apps/mobile && npx tsc --noEmit` passes.
  - `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad folder>` finishes without errors. Do not write the export into the repo.
  - `git status --short` shows only the files listed above, the task file, the report and PROJECT_STATE.md.
  - `grep -n "#[0-9A-Fa-f]\{6\}" apps/mobile/src/app/index.tsx apps/mobile/src/components/Button.tsx apps/mobile/src/components/ListRow.tsx apps/mobile/src/components/AddButton.tsx` prints nothing.
- The report has a "Manual check for Shahid" block: `cd apps/mobile`, `npx expo start`, open in Expo Go, switch Okay / Tight / Short and light / dark, and send screenshots of Home in okay light, okay dark and short light.

Out of scope:
- Tab bar, the Settings gear, the Plan, Money and History screens (next task).
- Quick add sheet, Salary late and Unpaid leave sheets, the salary-day goal line and Undo, the offline line.
- Primary button variant, the bottom sheet, the empty state.
- Engine, packages/engine, packages/shared, API, Clerk, DB, Prisma. No import from the repo's src/.
- The counting-in number animation, Reanimated or Moti, NativeWind, Tamagui, TanStack Query, Zustand.
- A unit test runner for apps/mobile.
- app.json fixes (web output, name, slug, splash), the dead reset-project script, the template extras.
- Any change to tokens.ts values, StatusChip.tsx, useTheme.ts, docs/design/* or other docs except this task, its report and PROJECT_STATE.md.

Safety notes:
- No DB, no migrations, no engine change, no secrets. No .env file.
- No npm install anywhere. Do not run `npm install` at the repo root (its postinstall runs prisma generate).
- No `expo login` or EAS commands.
- Do not commit; /next commits after the audit.

Status: accepted
