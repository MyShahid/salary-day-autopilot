# Report 008: Design research

## Summary
Wrote docs/design/design-research.md: 4 skills checked from their SKILL.md, 10 inspiration apps, 3 palettes, 2 fonts, navigation options. READ
Pick: ui-mobile plus frontend-design, Deep indigo #3730A3, Inter with tabular-nums, 4 bottom tabs. INFERRED
Most app and font facts come from search snippets, not full pages. READ

## Step 0 result
- Branch task/001-fill-claude-md, not main. READ (git status)
- Uncommitted: docs/PROJECT_STATE.md (Next step now points at task 008) and untracked docs/tasks/008-design-research.md. Both are this task's setup, so I went on. READ (git diff)
- `git fetch origin` ran. origin/main top is 3bf7e44. READ
- Both target files are new, so no file history. READ
- Task Status was "approved". READ

## Files changed
- docs/design/design-research.md: new, the research doc. READ
- docs/reports/008-design-research.md: new, this report. READ
- docs/tasks/008-design-research.md: Status set to done-pending-audit. READ

## Commands run
- `git status`, `git fetch origin`, `git log origin/main --oneline -30`, `git diff docs/PROJECT_STATE.md`: clean apart from task setup. READ
- `grep -n -i "tab\|nav\|quick add" docs/design/wireframes.md` and `sed -n 100,175p`: Home has a "+ Add" button, no tab bar drawn. READ
- Local node script (scratchpad, not in repo) computing WCAG contrast ratios for 16 colour pairs. All pairs 5.48:1 or more. READ
- `grep -c "^## " docs/design/design-research.md` printed `7`. READ
- The em dash grep from Done means, on both files, printed nothing. READ (re-run after this report was written; the dash itself is left out here so the grep stays empty)

Web searches run (all mode standard):
1. best designed mobile apps 2026 UI inspiration
2. Expo Google Fonts tabular figures Inter font-variant-numeric React Native
3. Material Design 3 navigation bar 3 to 5 destinations guidelines
4. Inter font tabular numbers tnum feature rsms
5. Headspace app redesign design case study colour illustration
6. Monzo app design spending colour hot coral
7. Duolingo empty state streak design motion case study
8. Airbnb app redesign bottom tab bar design article
9. CRED app design neumorphism NeoPOP design system
10. Things 3 app design award Cultured Code Apple Design Award
11. Citymapper app design clear transit "Get me somewhere" UX
12. Copilot Money app design award iOS budgeting
13. React Native fontVariant tabular-nums style prop docs
14. IBM Plex Sans tabular figures OpenType features google fonts
15. Zomato app design system Sushi redesign
16. Manrope font tabular figures tnum OpenType features
17. Apple Human Interface Guidelines tab bars number of tabs
18. Expo Router tabs layout bottom tabs docs
19. Material 3 dark theme avoid pure black surface colors guidance
20. Flo period tracker app design UI case study
21. WCAG 1.4.1 use of color not the only visual means

Pages fetched in full (web-fetch agent): the 4 SKILL.md raw files, frontend-design LICENSE.txt, wshobson ui-design tree, alinaqi repo page, awesome-skills repo page. READ

## Done means
- 7 sections with the right names: PASS. grep printed 7. READ
- Design skill table for all 4, URL each, one pick: PASS. Pick is ui-mobile plus frontend-design. No install done. READ
- 8 to 10 inspiration apps, at most 3 money: PASS. 10 apps, 3 money (Copilot, Monzo, CRED). Each has pattern, screen, URL. READ
- Colour: 3 options, brand hex, neutrals, okay/tight/short in light and dark with text: PASS. Brands indigo, blue, violet. READ
- Type: 2 free fonts with tabular figures, Expo, URL: PASS with risk. Inter and Manrope. Manrope tnum source is a third-party repo. READ
- Navigation with tab count, names, Quick add place, sources: PASS. READ
- Recommendation in at most 8 lines: PASS, 6 lines. READ
- Every web claim has a URL, claims tagged: PASS. READ
- Report lists searches and failed pages: PASS. READ
- No em dash in both files: PASS. grep printed nothing. READ

## Found, not fixed
- alinaqi/claude-bootstrap now redirects to alinaqi/maggy. Task file URL is stale. READ (web-fetch agent)
- frontend-design licence sits in the skill folder, not repo root (root LICENSE is 404). READ (web-fetch agent)
- react-native-design keeps its main content in references/details.md, not read. READ
- awesome-skills/mobile-app-design claims MIT but has no LICENSE file. READ
- Wireframes have no tab bar or Settings entry point. The navigation in design-research.md is a direction only; wireframes.md was not changed (out of scope). READ

## Could not verify
- Full text of the app articles: only search snippets were read for Copilot, Monzo, CRED, Headspace, Duolingo, Airbnb, Citymapper, Things 3, Flo, Zomato. INFERRED that snippets match pages.
- Whether `fontVariant: ['tabular-nums']` works on Android. INFERRED
- Whether `@expo-google-fonts/inter` and `@expo-google-fonts/manrope` static files keep `tnum`. INFERRED
- Whether `@expo-google-fonts/manrope` exists as a package (not searched). INFERRED
- Current Material 3 dark surface values; only the Material 2 #121212 page appeared. READ (snippet)
- No page failed to load. The root LICENSE 404 for anthropics/skills is a missing file, not a load failure. READ
