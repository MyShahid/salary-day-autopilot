# 010: Expo app in apps/mobile with style tokens and a device style check screen
Type: implementation
Goal: Create the Expo Router app in apps/mobile with the task 009 style tokens and Inter, and one "Style check" screen that Shahid opens in Expo Go to test tabular numbers, Intl on Hermes and both colour modes.

Context facts:
- Decision (Shahid, 26 Nov): Expo app lives in apps/mobile, Expo Router, TypeScript, latest SDK so Expo Go works, own package.json for now. Code must be production-shaped so it carries straight into development. No separate prototype folder. Root workspace setup and moving the web app to apps/web wait for the Development phase gate. READ (docs/PROJECT_STATE.md Next step 2; memory note mobile-app-location)
- This task is the first part of PROJECT_STATE Next step 2. The first Home screen with fake data is the next task (011), not this one. READ (PROJECT_STATE.md Next step 2; split by /next rule "under 10 files")
- No engine, API, Clerk or DB in this task. READ (PROJECT_STATE.md Next step 2)
- PLAN stack for mobile: Expo (latest SDK), Expo Router, TypeScript. Later: TanStack Query, Zustand, react-hook-form, NativeWind or Tamagui. Do NOT add those now. READ (docs/PLAN.md section 8)
- Tools on this PC: Node v22.19.0, npm 11.16.0, Windows 11, Git Bash. The repo path has a space ("Khan Shahid"). READ (node -v, npm -v)
- Root tsconfig.json has `"include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"]` and `"exclude": ["node_modules"]`. So root `npm run typecheck` and `next build` will pick up apps/mobile files and fail. Fix: add "apps" to the root exclude list. READ (tsconfig.json)
- Root .gitignore has `node_modules/` (matches at any depth) and `.env*.local`. READ (.gitignore)
- Create the app with `npx create-expo-app@latest apps/mobile` (default template has Expo Router and TypeScript). Then run its `npm run reset-project` and choose delete (not move to app-example), so no sample code stays. INFERRED (template behaviour not checked; record what really happened in the report)
- Fonts: Inter static weight files from `@expo-google-fonts/inter`, loaded with `useFonts` in the root layout. Weights 400, 500, 600, 700, each its own fontFamily (`Inter_400Regular`, `Inter_500Medium`, `Inter_600SemiBold`, `Inter_700Bold`), because Android does not pick a static file from fontWeight. Install with `npx expo install` so versions match the SDK. READ (docs/design/style-basics.md "Type scale")
- Icons: use Ionicons from `@expo/vector-icons` (answers style-basics Open question 1). Check it is in the template package.json. INFERRED
- Colour tokens, light / dark (copy exactly). READ (style-basics.md "Colour tokens"):
  - brand #3730A3 / #A5B4FC; on-brand #FFFFFF / #1E1B4B; brand-pressed #312E81 / #C7D2FE
  - brand-soft #E0E7FF / #272547; brand-soft-pressed #C7D2FE / #312E81
  - background #F8FAFC / #121212; surface #FFFFFF / #1E1E1E; surface-pressed #F1F5F9 / #2A2A2A
  - text #0F172A / #E2E8F0; text-secondary #475569 / #94A3B8
  - border #E2E8F0 / #334155 (dividers only); border-strong #64748B / #64748B
  - okay #047857 / #34D399; on-okay #FFFFFF / #020617
  - tight #FBBF24 / #FCD34D; on-tight #020617 / #020617
  - short #B91C1C / #F87171; on-short #FFFFFF / #020617
  - scrim #000000 at 50% / #000000 at 60%
- Type scale (size / line height / weight). READ (style-basics.md "Type scale"):
  - display 48/56 Bold; title 24/32 SemiBold; heading 18/24 SemiBold; body 16/24 Regular; label 14/20 Medium; overline 12/16 SemiBold, letterSpacing 0.8, caps.
  - allowFontScaling stays on. Use minHeight, never fixed heights for text containers.
- Spacing xs 4, sm 8, md 16, lg 24, xl 32, 2xl 48. Radius sm 8, md 12, lg 20, full 999. Touch target at least 48 by 48. READ (style-basics.md "Spacing and touch")
- Status chips. READ (style-basics.md "Status chips"):
  - okay: word "Okay", icon checkmark-circle, label "Status: okay. You are on track until salary."
  - tight: word "Tight", icon contrast, label "Status: tight. Money is low until salary, spend carefully."
  - short: word "Short", icon alert-circle, label "Status: short. Bills are more than your money until salary."
  - Pill, radius full, minHeight 28, padding 4 by 12, icon 16, gap 4, word in label style at SemiBold. Fill = status colour, word and icon = on-colour.
  - accessibilityRole "text", one accessibilityLabel for the whole chip, icon has no label.
- Engine status type is `"okay" | "tight" | "short"` (src/lib/engine/types.ts:159). Copy the union as a local type in the app; do NOT import from src/. READ (style-basics.md)
- Money: ₹ prefix with no space, Indian grouping (₹1,25,000), no decimals, no minus sign, every money Text has `fontVariant: ['tabular-nums']`. READ (style-basics.md "Money numbers")
- Android tabular-nums test (copy into the screen). READ (style-basics.md "Money numbers"):
  1. "₹1,111" on one line, "₹8,888" right under it, display style (48, Inter Bold), tabular-nums.
  2. Same pair at body size (16, Inter Regular).
  3. PASS if right edges line up. FAIL if "₹1,111" is visibly narrower. Manrope is the fallback, not in this task.
- Hermes Intl check: engine needs `Intl.DateTimeFormat` with `timeZone` (CLAUDE.md Gotchas, survey section 7). Money formatting may use `Intl.NumberFormat('en-IN')`, Hermes support unchecked. READ (style-basics.md Open question 2; docs/reports/000-survey.md section 7)
  - The screen shows, as plain text: `new Intl.NumberFormat('en-IN').format(125000)` (expect "1,25,000"), and today's date from `new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())`. Wrap each in try/catch and show the error text if it throws.
- Dark mode: follow the phone with `useColorScheme()` for now. The Light / Dark / System choice in Settings is later. INFERRED (style-basics.md Open question 5)

Files likely touched:
- apps/mobile/** (generated by create-expo-app; package.json, app.json, tsconfig.json, lockfile)
- apps/mobile/app/_layout.tsx (font loading, splash until fonts load, status bar per scheme)
- apps/mobile/app/index.tsx (Style check screen)
- apps/mobile/src/theme/tokens.ts (colours light and dark, spacing, radius, type scale)
- apps/mobile/src/theme/useTheme.ts (picks light or dark tokens from useColorScheme)
- apps/mobile/src/components/StatusChip.tsx
- tsconfig.json (root: add "apps" to exclude, nothing else)
- docs/reports/010-expo-app-style-check.md

Done means:
- apps/mobile exists, created with the latest create-expo-app, Expo Router, TypeScript. Report states the Expo SDK version and the Expo Router version from apps/mobile/package.json.
- No template sample screens or components left in apps/mobile (reset-project run, app-example deleted).
- tokens.ts holds every colour above for light and dark, the spacing, radius and type scale, values exactly as listed.
- Style check screen shows, scrollable, in this order: the 3 status chips; the 6 type styles with their names; colour swatches for the current mode (token name plus hex); the tabular-nums test at display and body size; the 2 Intl results.
- Colours switch when the phone changes light / dark.
- Every Text uses an Inter fontFamily; money Texts use tabular-nums.
- No new dependency except what create-expo-app adds, `@expo-google-fonts/inter` and `expo-font` (if not already present), installed with `npx expo install`.
- Root tsconfig.json change is only adding "apps" to exclude.
- Verify with:
  - `cd apps/mobile && npx tsc --noEmit` passes.
  - `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad folder>` finishes without errors (bundle builds). Do not write the export into the repo.
  - From the repo root: `npm run typecheck` passes (proves the exclude works).
  - `git status --short` shows only apps/mobile/, tsconfig.json, the task, report and PROJECT_STATE.md files; no node_modules, no .expo folder tracked.
- Report has a "Manual check for Shahid" block: run `cd apps/mobile` then `npx expo start` (or `npx expo start --tunnel` if the phone is on another network), scan the QR code with Expo Go, then read off: tabular-nums PASS or FAIL at both sizes, the two Intl lines, and whether dark mode switches. Ask him to send a screenshot.

Out of scope:
- Home screen, fake data, tabs, bottom sheets, buttons, list rows (task 011 and later).
- Engine, packages/engine, packages/shared, API, Clerk, DB, Prisma.
- Root package.json, pnpm or Turborepo workspaces, moving the web app.
- NativeWind, Tamagui, TanStack Query, Zustand, Reanimated or Moti.
- Manrope fallback, a custom money formatter, EAS Build, app icon and splash art.
- Any change to src/, docs/design/* or other docs except this task, its report and PROJECT_STATE.md.

Safety notes:
- No DB, no migrations, no engine change, no secrets. Do not create any .env file in apps/mobile.
- npm installs only inside apps/mobile. Do not run `npm install` at the repo root (its postinstall runs prisma generate).
- Do not run `expo login`, EAS commands or anything that needs Shahid's Expo account.
- Do not commit; /next commits after the audit.

Status: accepted
