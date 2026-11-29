# 017: Bottom sheet setup with @gorhom/bottom-sheet, proven on Style check
Type: implementation
Goal: Install @gorhom/bottom-sheet in apps/mobile, build one Spendura `Sheet` component to the style-basics spec, and prove it opens and closes in Expo Go from Style check.

Context facts:
- Decided by Shahid (28 Nov, "1 kr de, approved"): sheets use @gorhom/bottom-sheet, set up in its own small task 017 right after 016, proven on Style check in Expo Go like task 015. If gorhom fails in Expo Go on RN 0.88, stop and ask Shahid (dev build with true-sheet is the other way). READ (docs/PLAN.md section 6, "Bottom sheet decided")
- Why not HeroUI's sheet: HeroUI Native BottomSheet needs @lodev09/react-native-true-sheet, a native module stock Expo Go cannot load. READ (PLAN section 6, "Bottom sheet")
- Package facts (npm view, 29 Nov): @gorhom/bottom-sheet latest 5.2.14, last published 9 May 2026. Peers: react *, react-native *, react-native-gesture-handler >=2.16.1, react-native-reanimated >=3.16.0 || >=4.0.0-. READ
- apps/mobile has react-native 0.88.1, react-native-gesture-handler ~3.3.0, react-native-reanimated 4.7.1, react-native-worklets 0.13.0, expo ~58.0.26. Peers are met by version range. READ (apps/mobile/package.json). Whether gorhom 5.2.14 works with gesture handler 3.x and RN 0.88 at runtime is not proven. INFERRED (the reason for the Expo Go proof)
- JS only, no native module, so it should run in Expo Go. INFERRED (PLAN section 6)
- Install with `cd apps/mobile && npx expo install @gorhom/bottom-sheet`. The lockfile is apps/mobile/package-lock.json (a root package-lock.json also exists for the web app; it must not change). READ (ls)
- Root layout `apps/mobile/src/app/_layout.tsx`: `GestureHandlerRootView` outermost, then `HeroUINativeProvider`, then `StatusBar` and the `Stack`. Comment there: "HeroUI Native needs GestureHandlerRootView outermost, then its provider (task 015)." READ. `BottomSheetModalProvider` goes inside `HeroUINativeProvider`, wrapping the Stack, so modal sheets render above every screen. INFERRED
- Sheet spec, docs/design/style-basics.md "Bottom sheet" (READ):
  - surface fill, radius-lg (20) on top corners, padding 24, grab handle 32 by 4 in border-strong, centred, 8 from the top. scrim behind it.
  - Header row: title (title style) and a close icon button [x] (48 hit box, label "Close").
  - Main action is a full-width primary button at the bottom, above the keyboard when it is open.
  - Back gesture and tapping the scrim close it. accessibilityViewIsModal on iOS.
  - Used later for: Quick add, Salary received goal prompt, Salary late, Unpaid leave.
- Tokens: `colors.surface`, `colors.borderStrong`, `colors.scrim` (#00000080 light, #00000099 dark, already includes the alpha), `radius.lg` 20, `spacing.lg` 24, `spacing.sm` 8, `touchTarget` 48, `typeScale.title`. From `@/theme/tokens` and `useTheme()` in `@/theme/useTheme`. READ (theme/tokens.ts)
- Android back button: a gorhom modal does not close on the hardware back button by itself; the Sheet must listen with `BackHandler` while open and call dismiss. INFERRED (check gorhom docs/types in node_modules before writing it; do not guess props)
- Use gorhom's `BottomSheetModal`, `BottomSheetView` and `BottomSheetBackdrop` (scrim, tap closes). Read their props from `node_modules/@gorhom/bottom-sheet/lib/typescript` before use. INFERRED (names), check READ during the task.
- Primary button inside the sheet: HeroUI `<Button variant="primary">` as used in `src/app/style-check.tsx`. READ
- Motion rule (PLAN section 9, 28 Nov): bottom sheets slide up smoothly. Use gorhom's own animation; with Reduce motion on, it should not animate (check whether gorhom has an `animateOnMount` / reduce motion option; if none, note it). INFERRED
- Style check `src/app/style-check.tsx` has a HeroUI section that ends with the text "Bottom sheet: not in this task. It needs a native module Expo Go cannot load (PLAN, 28 Nov)." That line is replaced by an "Open sheet" button and the demo sheet. READ
- Demo sheet content: title "Sample sheet", one body line "This is how Quick add and Salary late will open.", primary button "Done" that closes it. INFERRED (placeholder text)
- No hex colours outside tokens.ts and global.css (task 015 rule). READ (global.css header)

Files likely touched:
- apps/mobile/package.json, apps/mobile/package-lock.json
- apps/mobile/src/app/_layout.tsx
- apps/mobile/src/components/Sheet.tsx (new)
- apps/mobile/src/app/style-check.tsx
- docs/reports/017-bottom-sheet-setup.md

Done means:
- @gorhom/bottom-sheet in apps/mobile/package.json dependencies; root package-lock.json unchanged.
- `Sheet` component: props at least `{ open, onClose, title, children }` (or a ref API, say which in the report); surface fill, top radius 20, padding 24, grab handle 32 by 4 border-strong, scrim backdrop that closes on tap, header with title and a 48 Close button labelled "Close", Android back closes it, accessibilityViewIsModal set.
- Style check: "Open sheet" button opens the demo sheet; Done, Close, scrim tap, swipe down and Android back all close it.
- No hex colours in changed files (grep `#[0-9A-Fa-f]{3,8}` on Sheet.tsx, style-check.tsx, _layout.tsx empty).
- Verify with:
  - `cd apps/mobile && npx tsc --noEmit` passes.
  - `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad folder>` finishes without errors. Not into the repo.
  - `git status --short` shows only the files above and this task file.
- Report lists the phone check for Shahid: opens from Style check, slides up smoothly, all 5 ways close it, light and dark, Home and tabs still work.
- If the app crashes in Expo Go or the export fails because of gorhom, stop, do not try another library, and write the error in the report for Shahid.

Out of scope:
- Using the sheet on Home (Quick add, Salary late, Unpaid leave: later tasks).
- true-sheet, a dev build, HeroUI BottomSheet.
- Changes to Home, tokens.ts, global.css, tab layout, settings, engine.
- Removing unused Button.tsx and AddButton.tsx.

Safety notes: UI only. One new dependency (approved by Shahid, 28 Nov). No engine, DB, migration, API or secret.
Status: accepted
