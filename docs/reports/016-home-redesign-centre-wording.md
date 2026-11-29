# Report 016: Home redesign, centred number, 28 Nov wording and numbers

## Summary
Home now uses HeroUI Button, Card and Chip, with the number, chip and sentence centred in one Card and top padding `insets.top + spacing.xl`. Fake data is reworked for 28 Nov (2 days): 1,324 / 224 / 0, new wording, Paid with amounts. New `CountUpRupees` counts the safe to spend number up in 700 ms ease-out, skips with Reduce motion, and the screen reader gets the final amount only.

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ
- `git fetch origin` ran; origin/main top is 3bf7e44. READ
- Uncommitted before start: docs/PLAN.md (bottom sheet decision, task order) and docs/PROJECT_STATE.md (016 approved), plus this untracked task file. All are about approving this task, so not foreign. READ (git diff)
- `git log -- fakeHome.ts index.tsx`: last touched by 96c4e51 (task 013). READ
- Task Status was `approved`. READ

## Files changed
- `apps/mobile/src/data/fakeHome.ts`: 28 Nov comment, `paid` now `{ title, amount }[]`, new days line, sentences, salary line, numbers 1,324 / 224 / 0 with maths comments. READ
- `apps/mobile/src/app/(tabs)/index.tsx`: HeroUI Button for every Home button, Card around the safe to spend block (centred), HeroUI Chip with Ionicons icon, word and StatusChip labels, new headings, Paid line with amounts and spoken label, salary line with [Change bill order] and [See next month's plan], top padding xl. READ
- `apps/mobile/src/components/CountUpRupees.tsx` (new): count-up with Reanimated `withTiming` + `Easing.out(Easing.cubic)`, `useReducedMotion`, `useAnimatedReaction` + `scheduleOnRN`, `Math.floor` per frame, label `rupeesLabel(amount)`. READ
- `apps/mobile/src/global.css` (added after Shahid's phone test, approved 28 Nov, PLAN section 6 "Home red screen fix"): `@theme inline static` points `--color-default-hover`, `--color-accent-hover`, `--color-danger-hover`, `--color-danger-soft-hover` to new per light/dark vars with token hex values; `@theme static { --theme: default; }`. READ
- `docs/PLAN.md`: dated entry for the red screen fix decision. READ
- `docs/reports/016-home-redesign-centre-wording.md` (this file).
- `docs/tasks/016-home-redesign-centre-wording.md`: Status only.

## Commands run
- `cd apps/mobile && npx tsc --noEmit`: exit 0, no output. READ
- `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad>/export016`: exit 0, "android bundles (1): entry-...hbc (5.6MB)", "Exported". READ
- `grep -nE "#[0-9A-Fa-f]{3,8}"` on the 3 changed code files: no match (exit 1). READ
- `git diff --stat -- apps/mobile/package.json package-lock.json apps/mobile/package-lock.json`: empty. READ
- After the red screen fix: `npx tsc --noEmit` exit 0; `npx expo export --platform android --clear --output-dir <scratchpad>/export016b` "Exported", no errors; bundle contains `--default-hover`, `--danger-soft-hover`, `--theme` and `c7d2fe`. READ
- `git status --short`: index.tsx, fakeHome.ts, CountUpRupees.tsx, PLAN.md, PROJECT_STATE.md, task 016 file (+ this report). READ

## Done means
- Centred overline, number, chip on its own line under the number, then centred sentence: PASS in code. `safeBlock` has `alignItems: 'center'`, items in that order, text has `textAlign: 'center'`. READ. Look on phone: not checked.
- Top padding `insets.top + spacing.xl`: PASS. READ (index.tsx)
- Wording exactly as Context facts, all three states: PASS. Days line `2 days to salary · Mon 30 Nov`; okay and tight sentence `You have ₹X left after bills are paid. It has to last 2 days, until your salary on Mon 30 Nov.`; short `You have ₹0 left after bills are paid. Salary comes on Mon 30 Nov.`; headings `Set aside, left after bills paid` and `What I did for you`; salary line and two buttons; Paid line renders `Paid: Bike EMI ₹5,688 · AirFiber ₹707`. READ (code), INFERRED (rendered string from `paidText`)
- Numbers 1,324 / 224 / 0 with maths comments, whole rupees, none negative: PASS. READ (fakeHome.ts)
- Paid line shows amounts, label in words: PASS. Label is `Paid: Bike EMI, 5,688 rupees. AirFiber, 707 rupees.` via `rupeesLabel`. READ (code), INFERRED (output string)
- HeroUI Button / Card / Chip with icon, word, StatusChip labels: PASS. Labels copied word for word from StatusChip.tsx. READ
- Count-up from ₹0 on open, old to new on preview change, 700 ms ease-out, instant with Reduce motion, label final only: PASS in code. Outer View has `accessible` and label `Safe to spend today, <final> rupees`; inner Text label is `rupeesLabel(amount)`. READ. Smoothness and TalkBack: not checked on phone.
- No hex in changed files, no new deps: PASS for the 3 task files. global.css (added by the fix) has hex, which its header allows (only place besides tokens.ts, task 015). READ
- tsc passes: PASS. READ
- expo export finishes: PASS. READ
- git status only the listed files, task file and PROJECT_STATE.md: FAIL as written, PASS in spirit. docs/PLAN.md is also modified, but it was already modified before this run (Shahid's 28 Nov bottom sheet decision, written by the approval step). READ
- Report lists the phone check: PASS, see below.

## Phone check for Shahid (Expo Go)
1. Home: number, chip and sentence are centred; chip sits alone under the number.
2. More room at the top than before.
3. Tap Okay, Tight, Short in Preview only: wording matches, numbers ₹1,324 / ₹224 / ₹0, short banner shows in Short.
4. Paid line: `Paid: Bike EMI ₹5,688 · AirFiber ₹707`.
5. On cold open the number counts up from ₹0 smoothly; switching state counts from the old to the new number; digits do not jump sideways.
6. Turn on Remove animations (Android Settings, Accessibility): number shows at once.
7. TalkBack: number reads the final amount once, chip reads its status sentence, Paid reads amounts in words.
8. Light and dark mode: chip icon colour matches chip text; Card and buttons look right.

## Red screen on Home (Shahid's phone, 28 Nov)
- Shahid saw a red screen on Home: `Invalid color value: "invalid"`. READ (Shahid's message)
- HeroUI Button calls `useThemeColor(['accent-hover','default-hover','danger-hover','danger-soft-hover'])` and uses the value as the press highlight colour; `useThemeColor` returns the string `'invalid'` when Uniwind gives undefined. READ (`heroui-native/lib/module/components/button/button.js:64`, `helpers/external/hooks/use-theme-color.js:63-76`)
- HeroUI defines those 4 with `color-mix(in oklab, ...)` in `theme.css`. That Uniwind did not resolve them on native is a guess. INFERRED
- Fix: plain per-theme colours in global.css (see Files changed). danger-hover and danger-soft-hover have no Spendura token, so they use short and surfacePressed for now; Home has no danger button. INFERRED
- Not yet seen on the phone after the fix.

## Found, not fixed
- Chip icon, word and labels are now copied in index.tsx and StatusChip.tsx (StatusChip does not export its table and was out of scope). Future wording change must touch both. READ
- Chip icon colour uses Spendura `onOkay/onTight/onShort` tokens, while the HeroUI Chip label uses the theme's foreground for success/warning/danger. If they differ, icon and word may not match. INFERRED
- `useReducedMotion` in Reanimated reads the setting once at load; turning Reduce motion on while the app runs may need an app restart. INFERRED
- `components/Button.tsx` is now imported by no file in apps/mobile/src (grep for `components/Button'` is empty). Left in place, out of scope. READ

- Shahid's Metro log (28 Nov) shows `WARN Uniwind - We couldn't find your variable --theme`. Source: HeroUI `useLibraryTheme` reads `--theme` and falls back to `'default'` when missing (READ, `heroui-native/lib/module/helpers/internal/hooks/use-library-theme.js:23-27`). Chip uses it, and Home now has a Chip (INFERRED). Harmless; fix is one line in `global.css` (out of scope here).
- Same log shows HeroUI's "Styling Principles" INFO. It is a dev tip, not an error; it can be turned off with `config.devInfo.stylingPrinciples: false` on the provider in `_layout.tsx` (out of scope). READ (log text)

## Could not verify
- Whether the red screen is gone after the global.css fix. Needs Shahid to reload Expo Go (shake, Reload, or restart `npx expo start --clear`).
- Anything on a real phone (layout, motion smoothness, Reduce motion, TalkBack, dark mode). Needs Shahid's phone check.
- Whether `Link asChild` passes press to the HeroUI Button for Open Style check. Typecheck and bundle pass; behaviour not seen. INFERRED

## Round 2 after Shahid's phone check (28 Nov)
Shahid's feedback and decisions: PLAN section 6 "Home phone check after task 016". READ
- Chip centred: `className="self-center"` on the HeroUI Chip, because HeroUI `chip.css` sets `.chip__root { align-self: flex-start; }`. READ (chip.css), INFERRED (fix works, not seen on phone)
- Gap between sections 24 to 32 (`content.gap` = `spacing.xl`). READ
- New `HomeData.balance` (9,000 / 6,800 / 200), shown under the days line as "In your account ₹9,000", label "In your account, 9,000 rupees". READ
- Sentence changed from the task wording (Claude's proposal, Shahid to confirm on phone): okay/tight "₹6,351 is kept for bills and savings, so ₹2,649 (₹449) is free to use." + new line "It has to last 2 days, until your salary on Mon 30 Nov."; short "Your bills need more than ₹200, so ₹0 is free to use." + new line "Salary comes on Mon 30 Nov." The new line is a `\n` in the Phrase. READ
- Not in 016 (own tasks, Shahid approved): "What I did for you" box, 3 colour directions page. READ (PLAN)
- `npx tsc --noEmit` exit 0; `npx expo export --platform android --output-dir <scratchpad>/export016c` "Exported"; hex grep on fakeHome.ts and index.tsx empty. READ
- Done means wording item now differs from the task text by Shahid's request. Auditor: check against PLAN section 6, not the original task wording.

## Round 3 (28 Nov, Shahid: "home screen is messed it has too many text now")
Decisions: PLAN section 6 "Home layout" and "Correction". READ
- Top row: "In your account" overline + ₹9,000 (title size) with the gear. The days line moved into the card. READ
- Safe to spend card: overline, number (count-up), chip, "2 days until your salary · Mon 30 Nov". No sentence, no tight note (`note` removed from HomeData). READ
- "Paid this cycle" is now a ListGroup with amounts, placed before Set aside. READ
- Set aside: "₹6,351 kept for bills and savings" (short: "₹351 needed for bills"), the list, then a soft box "₹2,649 is free to use" (₹449, ₹0). READ
- "What I did for you" is a rounded box like ListGroup: icon in a soft circle, title + reason, amount right, "See all" row with chevron as the last row. New `Decision` type in fakeHome.ts. READ
- `paidText`, `paidLabel`, `Bullet` removed from index.tsx. READ
- Colour options page published (private): https://claude.ai/artifact/9fXNYKJ3eQsNWKpkJbFCmY. App colours not changed yet; waiting for Shahid's pick. READ
- `npx tsc --noEmit` exit 0; `npx expo export --platform android --output-dir <scratchpad>/export016d` "Exported"; hex grep on fakeHome.ts and index.tsx empty. READ
- Not seen on the phone. INFERRED

## Round 4 (28 Nov): Berry plum colours
Shahid picked Berry plum, light plum on light phones and dark plum on dark phones (PLAN section 6 "Colours decided"). READ
- `docs/design/style-basics.md`: colour table rows brand, on-brand, brand-pressed, brand-soft, brand-soft-pressed, background, surface, surface-pressed, text, text-secondary, border, border-strong now Berry plum; intro line and dark background rule updated; contrast table recomputed. Status colours and scrim unchanged. READ
- `apps/mobile/src/theme/tokens.ts`: same 12 tokens, light and dark. READ
- `apps/mobile/src/global.css`: every HeroUI var mapped from those tokens updated in the light and dark blocks, including the 016 press colours. READ
- Contrast (Node, WCAG 2.1, script in scratchpad): all text pairs 4.5:1 or more (lowest: text-secondary on brand-soft 5.21:1 light), UI pairs 3:1 or more (border-strong on surface 4.04:1 light, 3.52:1 dark). READ
- No old indigo or slate hex left in apps/mobile outside node_modules (grep). READ
- `npx tsc --noEmit` exit 0; `npx expo export --platform android --clear --output-dir <scratchpad>/export016e` "Exported". READ
- Out of the original 016 scope (tokens.ts, global.css, docs/design/*), changed on Shahid's decision. Auditor: check against PLAN section 6.
- Style check still shows the colour swatches from tokens.ts, so it now shows plum too. INFERRED

## Round 5 (28 Nov)
PLAN section 6 "Round 5 feedback". READ
- Gap between sections 32 to 48 (`spacing['2xl']`). READ
- Set aside: one heading row "Set aside" with the total on the right (₹6,351, short ₹351); kept line removed (its "bills and savings" wording left out Emergency money). New `setAsideTotal`. READ
- Left line under the list: "₹2,649 left. Over 2 days that is ₹1,324 a day." (tight ₹449 / ₹224; short "₹0 left. Bills come first until salary."). `freeLine` renamed `leftLine`. READ
- `npx tsc --noEmit` exit 0; `npx expo export --platform android --output-dir <scratchpad>/export016f` "Exported". READ
- Not changed, needs Shahid: paise (AirFiber still ₹707), engine check of the Home numbers. See PLAN.

## Round 6 (28 Nov)
PLAN section 6 "Round 6 feedback". READ
- Gap between sections 48 to 40 (`spacing.xl + spacing.sm`). READ
- Icons: wallet in a soft circle next to "In your account"; Paid rows (Bike EMI cash, AirFiber wifi), Set aside rows (Airtel phone, Savings flag, Emergency money shield), What I did rows (kept lock, savings trending up, skipped skip). One `IconRow` + `IconGroup` in index.tsx for all three lists; `ListGroup`/`ListRow` no longer used by Home. READ
- Set aside: overline "Set aside", then "₹6,351 is spread across bills, savings and emergency money" (short "₹351 is needed for bills"), list, soft box "₹2,649 is free to use" (heading size). "₹X a day" line removed. READ
- Salary line: "On salary day (Mon 30 Nov), bills get first priority, then savings, then spending." READ
- `npx tsc --noEmit` exit 0; Android export "Exported"; hex grep empty. READ

## Round 7 (28 Nov): raised "+" in the tab bar
Shahid: Home "all looks good now"; Add moves to the centre of the tab bar as a raised round "+" (PLAN section 6 "Round 7"). READ
- New `src/components/TabAddButton.tsx`: 56 round brand circle with a "+" icon, 4 px ring in the surface colour, lifted 20 above the bar, label "Add an entry". Runs onPress only (not wired), never opens a tab. READ
- New `src/app/(tabs)/add.tsx`: empty route the centre tab needs; never shown. READ
- `src/app/(tabs)/_layout.tsx`: tab order Home, Plan, +, Budget, History; the 4 normal tabs unchanged. READ
- `index.tsx`: floating Add pill removed; bottom padding `spacing.xl + 20`. READ
- `components/AddButton.tsx` is now imported by nothing (left in place). READ (grep)
- A `npx prettier --write` on _layout.tsx reformatted the whole file (no repo prettier config, it used double quotes); file restored from HEAD and the change re-applied by hand. READ
- `npx tsc --noEmit` exit 0; Android export "Exported"; hex grep on the 4 files empty. READ
- Could not verify: whether Android clips the lifted circle at the top of the tab bar. Needs the phone. INFERRED risk

## Round 8 (28 Nov)
- Short banner and safe to spend card wrapped in one View with a 16 gap (`bannerAndCard`), so the 40 section gap no longer sits between them. READ
- Negative amounts: none shown. `formatRupees` drops the sign (`lib/money.ts:1-2`), engine `safeToSpendToday = Math.max(0, ...)` (`src/lib/engine/plan.ts:608`), shortfall said in words ("Short by ₹151"). READ
- `npx tsc --noEmit` exit 0; Android export "Exported". READ

## Round 9 (28 Nov)
- Space above the safe to spend block (or Short banner) 40 to 24 via `marginTop: -spacing.md` on `bannerAndCard`; space below stays 40. READ
- tsc exit 0; Android export "Exported". READ
- Round 10: space above 24 to 32 (`marginTop: -spacing.sm`). tsc exit 0. READ
- Round 11: top padding `insets.top + spacing.xl` (32) to `insets.top + spacing.lg` (24), Shahid found In your account and the gear too low. This replaces the original Done means item "Top padding is insets.top + spacing.xl". tsc exit 0; Android export "Exported". READ
- Round 12: top padding 24 to 12 (`insets.top + spacing.sm + spacing.xs`). tsc exit 0. READ
