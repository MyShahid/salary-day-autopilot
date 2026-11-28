# 015: Set up HeroUI Native in apps/mobile with the Spendura theme, proven in Expo Go
Type: implementation
Goal: Install HeroUI Native in apps/mobile, put the Spendura colours and Inter into its theme for light and dark, and show a few kit components on the Style check screen so Shahid can see the new look on his phone.

Context facts:
- Decision (Shahid asked Claude to pick, 28 Nov): UI kit is HeroUI Native. Fallback if it cannot run in Expo Go: react-native-reusables. READ (docs/PLAN.md section 6, "28 Nov Home feedback")
- Repo: github.com/heroui-inc/heroui-native, Apache 2.0, latest release v1.1.1 on 19 Nov 2026. Official setup: https://heroui.com/docs/native/getting-started/quick-start. Follow that page exactly; do not guess setup steps. READ (gh, 28 Nov)
- Styling is Tailwind 4 classes through Uniwind (README mentions "Uniwind configuration ready"). READ (README). Exact config files (metro.config.js, global.css, provider) come from the quick start page. INFERRED
- Kit components available (src/components in the repo): accordion, alert, avatar, bottom-sheet, button, card, checkbox, chip, dialog, input, list-group, menu, popover, radio, select, separator, skeleton, slider, spinner, surface, switch, tabs, text, text-field, toast, and more. READ (gh)
- heroui-native peerDependencies: react >=19, react-native >=0.81, react-native-reanimated ^4.1.1, react-native-gesture-handler ^2.28 || ^3, react-native-safe-area-context ^5.6, react-native-worklets >=0.5.1, react-native-svg ^15.12.1, tailwind-merge ^3.4, tailwind-variants ^3.2.2; optional @lodev09/react-native-true-sheet, expo-blur, react-native-screens. READ (heroui-native package.json)
- apps/mobile today: expo ~58.0.26, expo-router ~58.0.32, react 19.3.0, react-native 0.88.1, reanimated 4.7.1, gesture handler ~3.3.0, safe-area ~5.11.1, screens ~4.30.1, worklets 0.13.0, @expo/ui ~58.0.29. No svg, tailwind-merge, tailwind-variants, uniwind or tailwindcss yet. No metro.config.js, no babel config file. READ (package.json, ls)
- Install Expo-managed packages (react-native-svg) with `npx expo install` so versions match SDK 58. INFERRED
- Spendura theme to keep (task 009 rules), with values copied from `apps/mobile/src/theme/tokens.ts` (read it; do not invent values): brand indigo (light #3730A3, dark #A5B4FC per PLAN section 9), the okay / tight / short colours and their on-colours, slate neutrals, background, surface, border, text, textSecondary. Inter is the font (loaded today in the root layout) with tabular numbers for money. Touch targets 48. READ (PLAN section 9), INFERRED (exact token names, check tokens.ts)
- Map these into the HeroUI theme (its CSS variables or theme config, as the docs say) for light and dark. Hex values may appear only in the theme file(s), never in screens or components. INFERRED
- Style check screen: `apps/mobile/src/app/style-check.tsx` (reached from Home "Open Style check"). Add a "HeroUI" section there showing: Button (primary and secondary), Chip in okay / tight / short (colour plus text), Card with a ₹ amount in Inter tabular numbers, a Bottom sheet that opens from a button (smooth slide up and down), and a Skeleton loading placeholder (Shahid wants smooth loading, PLAN section 9, 28 Nov). Keep the existing style-check content. READ (file exists), INFERRED (section content)
- Home and the other tabs stay as they are in this task. The old components (Button, ListRow, StatusChip, AddButton) stay until task 016. READ (PLAN task order)
- If HeroUI Native does not run in Expo Go on SDK 58 (setup error, native module missing, or red screen), stop, revert the installs, and write the exact error in the report. Do not switch to the fallback in this task. INFERRED

Files likely touched:
- apps/mobile/package.json, apps/mobile/package-lock.json
- apps/mobile/metro.config.js (new, if the quick start needs it)
- apps/mobile/src/global.css or the path the quick start says (new)
- apps/mobile/src/app/_layout.tsx (provider and CSS import)
- apps/mobile/src/theme/heroui-theme file(s) as the quick start says (new)
- apps/mobile/src/app/style-check.tsx
- apps/mobile/uniwind or tailwind type file if the quick start adds one
- docs/reports/015-heroui-native-setup.md

Done means:
- heroui-native and its missing peers installed; versions listed in the report with the source of each.
- App starts; Home and tabs look and work as before.
- Style check has the HeroUI section with the 5 items, in light and dark, using Spendura colours and Inter.
- No hex outside the theme file(s) (grep `#[0-9A-Fa-f]{3,8}` in changed screens and components is empty).
- Verify with:
  - `cd apps/mobile && npx tsc --noEmit` passes.
  - `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad folder>` finishes without errors. Not into the repo.
  - `cd apps/mobile && npx expo-doctor` output pasted in the report (warnings listed, not fixed unless caused by this task).
  - `git status --short` shows only the files above, this task file and docs/PROJECT_STATE.md.
- Report lists the phone check for Shahid in Expo Go: Style check HeroUI section renders, sheet opens and closes smoothly, skeleton animates, chips readable in light and dark, Home unchanged.

Out of scope:
- Redesigning Home or any tab (task 016). Removing the old components. Calendar library (task 018). Engine (task 017).
- Changing tokens.ts values or the task 009 colour and font choices.
- iOS checks.

Safety notes: New dependencies (Shahid approved a UI kit on 28 Nov). No engine, DB, migration, API or secret. Do not run `npm audit fix` or upgrade Expo.
Status: accepted
