# 016: Home redesign: number in the centre, top padding, clearer wording, Paid amounts, 28 Nov numbers
Type: implementation
Goal: Rework Home in apps/mobile so the safe to spend number and its status chip sit in the centre, the top has more room, every line reads plainly, Paid shows amounts, and the fake numbers are right for 28 Nov (2 days to salary).

Context facts:
- Re-checked against task 015's report and commit d3ef860 on 28 Nov. READ
- HeroUI Native 1.1.1 is set up (task 015): `HeroUINativeProvider` in `src/app/_layout.tsx`, theme in `src/global.css`, classes via Uniwind `className` (e.g. `text-foreground`, `text-muted`). Used in `src/app/style-check.tsx`: `import { Button, Card, Chip, Skeleton } from 'heroui-native'`; `<Button variant="primary">` / `variant="secondary"`; `<Chip>` with `color` 'success' | 'warning' | 'danger'; `<Card><Card.Body><Card.Description>...`. Copy usage from style-check.tsx; do not guess other props. READ
- Theme mapping (task 015 report): okay = success, tight = warning, short = danger; brand = accent; secondary button = soft indigo; Button md height 48. READ
- No bottom sheet in this task (HeroUI BottomSheet needs true-sheet, not in Expo Go; PLAN section 6, 28 Nov "Bottom sheet"). Salary late? and Unpaid leave? stay unwired buttons until task 019. READ
- Kit use on Home (Claude's proposal, approved with this task): READ (files), INFERRED (choice)
  - Every Home button (Salary late?, Unpaid leave?, See all, Change bill order, See next month's plan, Open Style check) becomes HeroUI `Button`: Salary late? and Unpaid leave? secondary, the rest secondary too (only one primary on screen is not needed now). Not wired, like today.
  - The "Safe to spend today" block (overline, number, chip, sentence, note) sits in one HeroUI `Card`, centred.
  - Status chip: HeroUI `Chip` with the matching color, showing the same Ionicons icon and word as `components/StatusChip.tsx` (checkmark-circle Okay, contrast Tight, alert-circle Short) and the same accessibilityLabel strings from that file. Colour never alone (task 009 rule): icon plus word stay.
  - Keep ListRow / ListGroup for the set-aside list, AddButton and the Settings gear as they are. Old component files stay unchanged (StatusChip is still used by style-check).
- Motion in this task: only the safe to spend count-up. Rules (Shahid confirmed, PLAN section 9, 28 Nov "Safe to spend count-up"): on cold open the number counts from ₹0 to the amount in about 700 ms, fast at the start and slowing at the end (ease-out); when the preview state changes (okay / tight / short) it counts from the old amount to the new one; Inter tabular numbers so digits do not jump; Reduce motion on = show the final number at once; screen reader reads only the final amount; display only. READ
  - "Cold open only": Home in the tab navigator stays mounted on tab switch, so running on mount covers it. INFERRED
  - Build it with Reanimated 4.7.1 (installed): `useReducedMotion` and `useAnimatedReaction` are exported by react-native-reanimated, `scheduleOnRN` by react-native-worklets 0.13. READ (lib/typescript/index.d.ts). Each shown frame is formatted with `formatRupees` (whole rupees, `Math.floor` of the in-between value, never above the final amount). INFERRED
  - New component `src/components/CountUpRupees.tsx` with props `{ amount: number }`. The accessible text/label is always the final `rupeesLabel(amount)`, not the moving value.
- Screen transitions and skeleton loading are not in this task (Home has no loading with fake data). INFERRED
- Shahid's 28 Nov Home feedback and the wording proposals are in docs/PLAN.md section 6, "28 Nov Home feedback". READ
- Decided by Shahid (28 Nov): number centred; status chip (Okay / Tight / Short) centred just below the number, above the sentence; more padding at the top; heading "Set aside, left after bills paid"; Paid shows each bill's amount; this task comes after the UI kit setup (task 015) and before task 014. READ (PLAN section 6)
- Wording in this task is Claude's proposal from PLAN "Open"; Shahid approves it by approving this task, or changes it first. INFERRED
  - Days line: `2 days to salary · Mon 30 Nov` (30 Nov 2026 is a Monday: 1 Nov 2026 is a Sunday). READ (calendar)
  - Sentence (okay): `You have ₹2,649 left after bills are paid. It has to last 2 days, until your salary on Mon 30 Nov.` Tight: same with ₹449. Short: `You have ₹0 left after bills are paid. Salary comes on Mon 30 Nov.`
  - Decisions heading: `What I did for you` (replaces "What I did and why"). Lines and [See all] stay.
  - Salary line: `On salary day (Mon 30 Nov) your bills get paid first, then savings, then spending.` Two buttons under it: [Change bill order] and [See next month's plan] (both not wired, like today's buttons).
  - Paid line: `Paid: Bike EMI ₹5,688 · AirFiber ₹707` (AirFiber is ₹706.82; money is whole rupees until the paise tasks, PLAN section 6).
- Why the days were wrong: `apps/mobile/src/data/fakeHome.ts` has fixed text `'4 days to salary (30 Nov)'` and numbers worked for 26 Nov. READ
- The app must never work out money (CLAUDE.md Code rules; PLAN 28 Nov). So this task keeps hand-worked fake numbers, now for today 28 Nov. Live date and numbers come from the engine in task 018. INFERRED (split agreed in PLAN "Open")
- New hand-worked numbers for 28 Nov, 2 days left, set-asides total 6,351 (Airtel 351 + Savings 5,000 + Emergency 1,000), rounded down: READ (fakeHome.ts comments), INFERRED (maths)
  - Okay: balance 9,000. 9,000 - 6,351 = 2,649. 2,649 / 2 = 1,324.
  - Tight: balance 6,800. 6,800 - 6,351 = 449. 449 / 2 = 224.
  - Short: balance 200. 200 - 351 = short by 151. Safe to spend 0. Short banner text stays.
  - Top comment of fakeHome.ts changes to "Today is 28 Nov ... / 2 days".
- Today's Home (`apps/mobile/src/app/(tabs)/index.tsx`): ScrollView `paddingTop: insets.top + spacing.md`; days line row with the Settings gear at top right; [Salary late?] [Unpaid leave?] buttons under it; then the short banner, the "Safe to spend today" section (overline, number row with StatusChip to its right, sentence, note), "Set aside, left after bills" list, "Paid: ..." line, "What I did and why" bullets + [See all], salary row with [See plan], and a "Preview only" block. READ
- Tokens: spacing xs 4, sm 8, md 16, lg 24, xl 32 (`theme/tokens.ts:71-76`). Top padding becomes `insets.top + spacing.xl`. READ (tokens), INFERRED (value)
- `HomeData.paid` is `string[]` today. Change it to `{ title: string; amount: number }[]`. Accessibility label for the Paid line reads amounts in words via `rupeesLabel` (`lib/money.ts:16`). READ
- `formatRupees`, `phraseText`, `phraseLabel` live in `lib/money.ts`. Use Phrase for sentences with money. READ
- Keep the gear, the two buttons, the banner, "+ Add", the Preview only block and the Style check link working as today. READ

Files likely touched:
- apps/mobile/src/data/fakeHome.ts
- apps/mobile/src/app/(tabs)/index.tsx
- apps/mobile/src/components/CountUpRupees.tsx (new)
- docs/reports/016-home-redesign-centre-wording.md

Done means:
- "Safe to spend today", the big number and the status chip are centred, chip on its own line under the number, then the sentence (centred).
- Top padding is `insets.top + spacing.xl`.
- Days line, sentence, headings, Paid line and salary line use exactly the wording in Context facts, in okay, tight and short.
- Numbers are 1,324 / 224 / 0 with the comments showing the maths. All whole rupees, none negative.
- Paid line shows amounts and its screen reader label says them in words.
- Home buttons are HeroUI `Button`, the safe to spend block is a HeroUI `Card`, the status is a HeroUI `Chip` with icon, word and the StatusChip labels.
- Number counts up from ₹0 on open and to the new amount on a preview state change, about 700 ms ease-out; shows at once with Reduce motion; screen reader label is the final amount only.
- No hex colours in changed files (grep `#[0-9A-Fa-f]{3,8}` empty). No new dependencies; package.json and lock unchanged.
- Verify with:
  - `cd apps/mobile && npx tsc --noEmit` passes.
  - `cd apps/mobile && npx expo export --platform android --output-dir <scratchpad folder>` finishes without errors. Not into the repo.
  - `git status --short` shows only the files above, this task file and docs/PROJECT_STATE.md.
- Report lists the phone check for Shahid: centred number and chip, top padding, wording in all three states, Paid amounts, count-up smooth, Reduce motion, light and dark.

Out of scope:
- Engine in the app, live date (task 018). Salary late and Unpaid leave sheets and calendar (task 019). Bottom sheet setup (task 017). Task 014.
- Wiring any button. Bills screen. Paise display.
- Changes to tokens.ts, global.css, StatusChip.tsx, Button.tsx, ListRow.tsx, AddButton.tsx, tab layout, _layout.tsx, settings, style-check, docs/design/*.
- Bottom sheet, true-sheet, screen transitions, skeleton on Home.

Safety notes: UI and fake data only. No engine, DB, migration, API or secret. No new dependency.
Status: accepted
