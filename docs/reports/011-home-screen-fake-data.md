# Report 011: First Home screen with fake data in apps/mobile

## Summary
Home is built in apps/mobile/src/app/index.tsx from fake okay / tight / short data, with new secondary Button, ListRow, floating Add and money helpers.
Style check moved unchanged to its own route, style-check.tsx. A "Preview only" row switches the fake state.
tsc passes, Android export passes, hex grep is empty, no dependency change. Not yet seen on a phone.

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- Uncommitted before the run: docs/PROJECT_STATE.md (Next step now names task 011) and the untracked task file. Both belong to this task. READ (git diff)
- origin/main is at 3bf7e44, nothing new. READ (git fetch, git log origin/main)
- Last commit touching apps/mobile/src: 2973f16 (task 010). READ
- Task Status was "approved". READ

## Files changed
- apps/mobile/src/lib/money.ts (new): `formatRupees`, `rupeesLabel`, plus `Phrase`, `phraseText`, `phraseLabel` for sentences with money in them. READ
- apps/mobile/src/data/fakeHome.ts (new): `HomeData`, `SetAside`, and `fakeHome` with okay / tight / short. READ
- apps/mobile/src/components/Button.tsx (new): secondary variant only. READ
- apps/mobile/src/components/ListRow.tsx (new): `ListRow` (display only) and `ListGroup` (radius-md, 1 px dividers inset 16). READ
- apps/mobile/src/components/AddButton.tsx (new): floating "+ Add" pill, plus `addButtonClearance = 88`. READ
- apps/mobile/src/app/index.tsx: now Home. READ
- apps/mobile/src/app/style-check.tsx (new): byte-for-byte copy of the old index.tsx, function name still `StyleCheck`. READ (diff against HEAD:apps/mobile/src/app/index.tsx printed nothing)
- apps/mobile/src/app/_layout.tsx: index route `headerShown: false, title: 'Home'`, new style-check route titled "Style check". READ
- docs/reports/011-home-screen-fake-data.md (this file), task Status line.

## Commands run
- `cd apps/mobile && npx tsc --noEmit`: exit 0, no output. Run twice (before and after export). READ
- `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad>/export-011`: exit 0, "android bundles (1): entry-...hbc (2.9MB)", "Exported: ...scratchpad/export-011". Nothing written to the repo. READ
- `git status --short`: see Done means. READ
- `grep -n "#[0-9A-Fa-f]\{6\}" <index.tsx, Button.tsx, ListRow.tsx, AddButton.tsx>`: no output, exit 1. READ
- `git diff --stat -- apps/mobile/package.json apps/mobile/package-lock.json`: no output. READ
- grep for a minus before a digit or a "-" string in fakeHome.ts and money.ts: no output. READ

## Done means
- Home order top to bottom: PASS (code). index.tsx renders days line, [Salary late?] [Unpaid leave?], short banner (only when `shortBanner` is set, so short state only), "Safe to spend today" overline, big number with StatusChip in one row, sentence, tight note (tight only), set-aside group, "Paid:" line, decision lines, [See all], salary line with [See plan], floating Add. All text values come from fakeHome.ts; index.tsx holds only section labels and button titles. READ. Visual order on a phone not checked (see Could not verify).
  - Set-aside rows per state: okay has Electricity, Phone, Goal: Trip, Buffer; tight has no goal row (task context); short has Electricity and Phone only. READ (fakeHome.ts)
- Scrolls, last line not hidden: PASS (code). Content is in a ScrollView with paddingBottom `insets.bottom + 88`; Add sits at `bottom: insets.bottom + 16`, height 56, so 16 px clear space. READ. Not checked on a phone. INFERRED
- "Preview only" row at the bottom: PASS. Overline "Preview only", 3 secondary Buttons Okay / Tight / Short calling `setStatus`, and a Pressable `Link` to `/style-check` ("Open Style check"). This row is removed in the high-fi step (comment in index.tsx says so). READ
- Buttons not wired: PASS. Salary late?, Unpaid leave?, See all, See plan and + Add all use `notWired = () => {}`. Only the preview buttons and the Style check link do anything. READ
- Money: PASS (code). Every amount goes through `formatRupees` (big number, row amounts) or `phraseText`, which calls `formatRupees` (sentence, banner, decision lines). Each of those Texts has `moneyNumbers` and a rupees accessibilityLabel (`rupeesLabel` / `phraseLabel`). `formatRupees` uses `Math.abs`, and no fake value is negative, so no minus sign in any state. READ
- Type and colour: PASS. Every Text style starts from a `typeScale` entry (Button and AddButton spread `typeScale.body` and set `fonts.semiBold`, same as StatusChip). All colours are `colors.*` from `useTheme()`; hex grep empty. READ. iOS shadow uses `colors.scrim` as shadowColor. READ
- Light and dark: PASS (code). Every colour comes from `useTheme()`, which follows `useColorScheme()`. READ. Not checked on a phone. INFERRED
- No new dependency: PASS. package.json and package-lock.json have no diff. READ
- `npx tsc --noEmit`: PASS (exit 0). READ
- `npx expo export --platform android`: PASS (exit 0, output in scratchpad). READ
- `git status --short`: PASS. Shows only _layout.tsx, index.tsx, style-check.tsx, AddButton.tsx, Button.tsx, ListRow.tsx, src/data/, src/lib/, the task file, PROJECT_STATE.md (and this report after writing). READ
- Hex grep prints nothing: PASS. READ
- Manual check block: PASS, below.

## Manual check for Shahid
1. `cd apps/mobile`
2. `npx expo start`
3. Open in Expo Go on the Android phone.
4. Scroll to the bottom, tap Okay, Tight and Short in "Preview only". Switch the phone between light and dark.
5. Check: number and chip sit side by side, nothing hides behind "+ Add", buttons show a pressed colour, "Open Style check" opens the old screen.
6. Send screenshots of Home in okay light, okay dark and short light.

## Decisions made in this run (all INFERRED)
- Short state fake data beyond the banner, ₹0 and 2300 was not in the task: sentence "₹0 is left after bills and goals, spread over 18 days.", set-asides Electricity and Phone only (no buffer, no goal), decisions same as tight. Shahid may want different short copy.
- Short banner: short fill with on-short text, radius-md, padding 16. Not specified in the task.
- "xl 32 above the big number" done as lg section gap 24 plus marginTop 8 on the safe-to-spend section.
- Top padding: safe area top inset + 16.
- Salary line and [See plan] sit in one row (wireframe shows them on one line).
- Decision lines shown with a bullet character, hidden from screen readers.
- Style check link: Pressable inside `Link asChild`, label style in brand colour, minHeight 48, pressed fill surface-pressed, accessibilityRole "link".
- iOS shadow: shadowColor `colors.scrim`, opacity 0.3, radius 8, offset 0 by 4.
- Button has `alignSelf: 'flex-start'` and `overflow: 'hidden'` so the Android ripple stays inside the corners.

## Found, not fixed
- `formatRupees` drops the sign with `Math.abs`. If real engine data ever passes a negative amount by mistake, it shows as positive without warning. Fine for fake data; revisit when the engine is wired. INFERRED
- The days line and salary line are plain strings in fakeHome.ts ("1 Dec"). Screen readers will read "1 Dec" as written. A spoken form can come with real dates. INFERRED
- typedRoutes is on in app.json, but tsc passed with `href="/style-check"` without regenerated route types. Route type checking may not be strict yet. INFERRED

## Could not verify
- How Home looks and behaves on a real phone (layout, scroll, pressed states, ripple, light / dark, TalkBack labels). Needs the manual check above.
- iOS shadow (no iOS device). INFERRED
