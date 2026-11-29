# 017 report: Bottom sheet setup with @gorhom/bottom-sheet

## Summary
Installed @gorhom/bottom-sheet 5.2.14 in apps/mobile and built one `Sheet` component to the style-basics spec.
Style check now has an "Open sheet" button with the demo sheet. Typecheck and Android export pass.
Not yet proven in Expo Go on a phone: that is Shahid's check below.

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ
- Uncommitted before start: docs/PLAN.md (one line, 29 Nov task order), docs/PROJECT_STATE.md (Next step 1 says 017 approved), untracked docs/tasks/017-bottom-sheet-setup.md. All from /next creating this task, so not foreign. READ (git diff)
- `git fetch origin` ran. origin/main is at 3bf7e44, the hackathon history only. READ
- Last commits on the touched files: d3ef860 (task 015) for _layout.tsx, style-check.tsx, package.json. READ
- Task Status was "approved". READ

## Files changed
- apps/mobile/package.json: adds `"@gorhom/bottom-sheet": "^5.2.14"`. READ
- apps/mobile/package-lock.json: adds @gorhom/bottom-sheet 5.2.14 and its dependency @gorhom/portal 1.0.14 (40 lines). READ
- apps/mobile/src/components/Sheet.tsx (new): the Spendura `Sheet`. READ
- apps/mobile/src/app/_layout.tsx: `BottomSheetModalProvider` inside `HeroUINativeProvider`, wrapping StatusBar and Stack. READ
- apps/mobile/src/app/style-check.tsx: the "not in this task" line replaced by "Open sheet" button and demo sheet. READ
- docs/reports/017-bottom-sheet-setup.md (this file), docs/tasks/017-bottom-sheet-setup.md (Status only).

## Sheet API (READ, Sheet.tsx)
Controlled props, no ref API: `{ open: boolean; onClose: () => void; title: string; children?: ReactNode; action?: { label: string; onPress: () => void } }`.
- `open` true calls `present()`, false calls `dismiss()`.
- Every close path (swipe down, scrim tap, Close button, Android back) runs gorhom's `onDismiss`, which calls `onClose`. The action button's own `onPress` decides; in the demo it sets open false.

## How each spec item is met (READ, Sheet.tsx, unless tagged)
- Surface fill: `backgroundStyle` backgroundColor `colors.surface`.
- Top radius 20: `borderTopLeftRadius` / `borderTopRightRadius` = `radius.lg`, bottom corners 0.
- Padding 24: content `paddingTop` and `paddingHorizontal` `spacing.lg`, `paddingBottom` `spacing.lg + insets.bottom` (safe area added so the button clears the Android nav bar).
- Grab handle 32 by 4 in border-strong, 8 from top: `handleIndicatorStyle` width 32 height 4 `colors.borderStrong`; `handleStyle` paddingTop `spacing.sm`, paddingBottom 0. gorhom centres the indicator itself. INFERRED (default handle layout, not read in source)
- Scrim: `BottomSheetBackdrop` with `backgroundColor: colors.scrim` and `opacity={1}`, because the token already holds its alpha. gorhom's backdrop default is black with opacity 0.5, and its `style` prop is applied after the default style, so the token colour wins. READ (node_modules/@gorhom/bottom-sheet/src/components/bottomSheetBackdrop/BottomSheetBackdrop.tsx lines 101-117, styles.ts line 5)
- Scrim tap closes: `pressBehavior="close"`, `appearsOnIndex={0}`, `disappearsOnIndex={-1}`.
- Header: title in `typeScale.title`, `colors.text`; Close is a `Pressable` 48 by 48 (`touchTarget`), `accessibilityRole="button"`, `accessibilityLabel="Close"`, Ionicons `close` 24.
- Main action: HeroUI `<Button variant="primary" className="w-full">` at the bottom.
- Above the keyboard: `keyboardBehavior="interactive"`, `android_keyboardInputMode="adjustResize"`. Not tested (no input in the demo). INFERRED
- Swipe down: `enablePanDownToClose` (BottomSheetModal default is already true, set anyway). READ (BottomSheetModal.tsx line 52)
- Android back: `BackHandler.addEventListener('hardwareBackPress')` while `open`, calls `dismiss()`, returns true; removed when closed.
- accessibilityViewIsModal: set on `BottomSheetView` (it extends RN `ViewProps`). READ (bottomSheetView/types.d.ts)
- Reduce motion: gorhom has `overrideReduceMotion`, default `ReduceMotion.System`, which skips the animation when the phone setting is on. Left at default. READ (bottomSheet/types.d.ts lines 99-108, BottomSheet.tsx line 275)

## Commands run
- `md5sum package-lock.json` (root) before install: e13b175a2dbb4a9767684ba7cfb2fd96. READ
- `cd apps/mobile && npx expo install @gorhom/bottom-sheet`: "added 2 packages, and audited 589 packages". "3 moderate severity vulnerabilities" (npm audit, not looked into). READ
- `cd apps/mobile && npx tsc --noEmit`: no output, exit 0. READ
- `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad>/export-017`: "Exported: ...export-017", one android bundle `entry-f11d4356....hbc`. The bundle contains gorhom strings (grep count 10). READ
- `grep -nE '#[0-9A-Fa-f]{3,8}'` on Sheet.tsx, style-check.tsx, _layout.tsx: no matches. READ
- `md5sum package-lock.json` (root) after: e13b175a2dbb4a9767684ba7cfb2fd96, unchanged. READ
- `git status --short`: package.json, package-lock.json (apps/mobile), _layout.tsx, style-check.tsx, Sheet.tsx, docs/PLAN.md, docs/PROJECT_STATE.md, task 017, plus this report. PLAN.md and PROJECT_STATE.md are the /next edits from before this run. READ

## Done means
- @gorhom/bottom-sheet in apps/mobile/package.json dependencies; root lockfile unchanged: PASS (package.json line, md5 same before and after). READ
- Sheet component with all listed parts: PASS in code (see "How each spec item is met"). On-screen look not seen. READ for code, phone not checked.
- Style check "Open sheet" opens the demo; Done, Close, scrim tap, swipe down, Android back all close it: NOT VERIFIED. Wired in code (READ), needs Shahid's phone check.
- No hex colours in changed files: PASS (grep empty). READ
- `npx tsc --noEmit` passes: PASS. READ
- `npx expo export --platform android` to scratchpad finishes: PASS. READ
- `git status --short` shows only the listed files and the task file: PASS, plus docs/PLAN.md and docs/PROJECT_STATE.md from /next (not this run's edits). READ
- Report lists the phone check: PASS (below).
- Crash or export failure from gorhom: none in export. Expo Go runtime unknown.

## Phone check for Shahid (Expo Go, Android)
1. Settings, then Style check, HeroUI section, tap "Open sheet". The sheet slides up smoothly from the bottom, dark scrim behind it.
2. Look: white (light) or dark surface, rounded top corners, small grey handle at the top, "Sample sheet" title with an X on the right, the body line, a full-width "Done" button above the phone's nav bar.
3. Close it 5 ways, opening it again each time: tap Done; tap X; tap the dark scrim; swipe the sheet down; press the Android back button (the sheet should close, Style check should stay open).
4. Do 1 to 3 in light mode and in dark mode.
5. Go back to Home and switch tabs: everything still works as before.
6. If Expo Go crashes or shows a red screen when opening Style check or the sheet, send the error text. Per the task, no other library is tried; Shahid decides (dev build with true-sheet is the other way).

## Found, not fixed
- npm reports 3 moderate vulnerabilities in apps/mobile after install. Not checked whether gorhom adds any. READ (install output)
- gorhom 5.2.14 with react-native-gesture-handler 3.3 and RN 0.88: export bundles fine, but no runtime proof yet. INFERRED

## Could not verify
- Anything on a phone: animation, looks, the 5 close paths, light and dark, Reduce motion, TalkBack reading the sheet as modal.
- Keyboard behaviour (no text input in the demo sheet).
- iOS (no iOS device or simulator here).

## Follow-up 29 Nov: sheet does not open (phone check FAIL)
- Shahid, Expo Go Android: "Open sheet" does nothing, also after `npx expo start -c` and reload. No Metro warning. "Load again" works, so taps reach the code. READ (Shahid in chat)
- Shahid picked option A: temporary debug logs. Added to Sheet.tsx, each marked `TEMP DEBUG`: `enableLogging()` (gorhom's own logs), `[Sheet]` console.log in the open effect (with whether the ref is set), onChange, onAnimate, onDismiss and the content onLayout. `npx tsc --noEmit` passes. READ
- These lines must be removed before 017 is accepted.
- Log from Shahid's tap: `handlePresent ... status:6`, then `handlePortalRender status:6`, nothing more. READ
- Cause: status 6 is MODAL_STATUS.DISMISSING. On mount `open` is false, so Sheet's effect called `dismiss()` on a sheet that was never shown. gorhom set DISMISSING and stayed there, and `handlePortalRender` returns early while DISMISSING, so `present()` drew nothing. READ (node_modules/@gorhom/bottom-sheet/src/components/bottomSheetModal/BottomSheetModal.tsx lines 270-293, 399-415, constants.ts)
- The same thing would have happened after every close: gorhom resets to INITIAL on unmount, then `open` going false would call `dismiss()` again. READ (resetVariables, line 104)
- Fix in Sheet.tsx: a `shown` ref. Set true on present, false in onDismiss. `dismiss()` runs only when `shown` is true. `npx tsc --noEmit` passes. READ. Works on the phone: not yet checked.
- Phone check after the fix (Shahid, 29 Nov, Expo Go Android): sheet opens, all 5 close ways work (Done, X, scrim tap, swipe down, Android back). READ (Shahid in chat). Light and dark: both work (Shahid, 29 Nov). Home and tabs: not reported.
- Debug lines removed. `grep -nE "TEMP DEBUG|console\.log|enableLogging"` on Sheet.tsx: empty. Hex grep on Sheet.tsx: empty. `npx tsc --noEmit` passes. `npx expo export --platform android` to scratchpad export-017b: exit 0. READ
- The phone has not run the version without the debug lines. Only logging was removed. INFERRED (same behaviour)
