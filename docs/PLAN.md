# Salary Day Autopilot: Full App Plan (Planning to Launch)

Nov 15, 2026 · @Evrtya
(Repo copy. App working name is now Spendura. Decisions log in docs/PROJECT_STATE.md wins over this file if they differ.)

## 1. Summary

**What we are building:** a mobile app (Android first, then iOS) that tells a salaried person in India what is safe to spend until the next salary, and explains every decision in plain words. The hackathon web app already has the hard part: a tested money engine. We keep that engine and rebuild everything around it properly.

**Key decisions:**

- **Mobile:** React Native with Expo. One codebase gives Android and iOS, and EAS builds iOS in the cloud so no Mac is needed to build.
- **Backend:** a separate TypeScript API (Hono or Fastify) with Prisma and PostgreSQL. Next.js stays only for the landing page and privacy policy.
- **Shared money engine:** move `src/lib/engine` into a shared package so the app and the API run the exact same code. The app can show the plan even offline.
- **AI rule:** AI never calculates money. The engine calculates, AI only reads input (text, screenshots) and explains results.
- **Launch order:** Android first, iOS after real users are happy.
- **Cost target:** about ₹2,500 one-time to launch on Android, then ₹0 to ₹1,000 a month until real users arrive (estimates, see section 14).

**Pushback:** ship a small, solid v1 first, then add features in versions.

**Decisions log**

- 15 Nov 2026: Auth = **Clerk**. Free Hobby plan covers 50,000 monthly retained users per app; MFA needs Pro (confirm on clerk.com/pricing at signup).
- 15 Nov 2026: Database = **Neon PostgreSQL**, existing project on AWS Singapore. API host should run in a Singapore region too.
- 15 Nov 2026: MedaVida written permission not needed (Shahid's call). Private repo; re-read contract Sections 3 and 13 before public launch.
- 15 Nov 2026: Work order: Survey → Design → Shahid approves → Development.
- 15 Nov 2026: Working name = **Spendura**. Store, domain and trademark checks pending.
- 15 Nov 2026: Business model = free at launch, paid features later. Core safe-to-spend stays free. Entitlement checks from day one.

## 2. Current state (checked from the repo)

| Area | What exists |
| --- | --- |
| Stack | Next.js 15.5 (App Router), React 19, TypeScript, Tailwind 4, Prisma 6.19, PostgreSQL, zod 4 |
| Auth | Email + password (bcryptjs), JWT signed with `jose`, httpOnly cookie, 7 days. Middleware protects all routes |
| Database | User, Profile, Bill, Income, Goal, Event. Money as whole rupees (Int). 4 migrations |
| Money engine | `src/lib/engine`: monthly plan, priority order (rent, EMI, bills, card, yearly, groceries, buffer, goals, spending), cut order when salary is short, late salary, unpaid leave, next salary plan, invariant check |
| Tests | 57 Vitest tests, all on the engine |
| Screens | Login, Sign up, Home (safe to spend today, decisions, log entry, recent entries, next salary card), Settings (profile, bills, incomes, goals, balance) |
| API routes | `/api/me`, `/api/plan`, `/api/plan/next`, `/api/bills`, `/api/incomes`, `/api/goals`, `/api/events`, `/api/profile` (+ balance, next-salary) |
| Writes from UI | Mostly Server Actions (`src/app/actions`) |
| Deploy | README describes Vercel |

**Worth keeping:** engine design (priority order, cut order, plain-English decision sentences, invariant check), user isolation (every query scoped by `user.id`), zod on every input, tests.

## 3. What needs fixing before reuse

| # | Issue | Fix |
| --- | --- | --- |
| 1 | Cookie auth | Bearer tokens, stored in `expo-secure-store` (Clerk) |
| 2 | Writes are Server Actions | Every write becomes a REST route |
| 3 | Sign-up inserts fake sample data and ₹26,000 balance | Onboarding flow (salary, payday, balance, bills) |
| 4 | Holidays hardcoded (incl. Pongal "for Chennai") | Holiday list per state or employer, editable |
| 5 | Buffer ₹2,000 and floor ₹3,000 fixed | User settings with smart defaults |
| 6 | No password reset, verification, account deletion (INFERRED) | Auth provider + delete account screen |
| 7 | No rate limiting | Rate limit auth and AI routes |
| 8 | No CI | GitHub Actions: typecheck, lint, test on every PR |
| 9 | Tests only on engine | API tests for user isolation and validation |
| 10 | Engine inside Next.js app | Move to `packages/engine` |
| 11 | One credit card concept (INFERRED) | Multiple accounts and cards in v1.1 |

Must-fix for v1: 1, 2, 3, 6.

## 4. MedaVida

Decided: written permission not needed. Keep repo private. Re-read Sections 3 and 13 before public launch.

## 5. Names

Working name Spendura. Before locking: Play Store and App Store search, domain, trademark at ipindia.gov.in, then lock domain, handles and app ID (Android package name cannot change after launch).

## 6. Scope

**v1 (store launch)**

- Sign up / log in (email + Google; Apple when iOS ships), forgot password, delete account
- Onboarding: salary, payday, current balance, bills, EMIs, rent
- Home: "Safe to spend today", days to salary, buckets, "What I did and why" decisions
- Quick add: expense, card spend, extra income, bill paid, salary received, with undo
- Bills, incomes and goals screens (yearly and one-off incomes are planned in the cycle they fall in)
- Late salary and unpaid leave
- Leftover money (added 26 Nov 2026). Today the engine already rolls unspent money forward: safe today = spending left ÷ days left (`plan.ts:607-608`). This feature lets the user choose where leftovers go:
  - Salary day summary (build first): "This cycle you had ₹X left". Save all, save part (5/10/15/20/custom %), or add to next cycle's spending.
  - Next-morning card (build second): "Yesterday you spent ₹X less than planned". Keep it (default, spread over days left) or Move to savings. Shown only above a minimum (e.g. ₹100). Ignoring it = Keep it.
  - Setting: Leftovers: Ask me / Always keep / Always save.
  - Engine: one new event (e.g. `moved_to_savings`) used by both, with tests first and working undo. AI and app never calculate the amount. Build together with goal savings (ask first, auto opt-in).
- Next salary plan
- Reminders: bill due, payday, "you are spending fast" (local notifications)
- AI quick add from plain text ("450 swiggy", "paid 1200 electricity")
- Settings: buffer, spending floor, holiday list, dark mode
- Works offline for viewing; syncs when online

**v1.1:** categories and monthly chart, multiple accounts and cards, paste bank SMS/UPI message (AI), screenshot/receipt scan (AI), monthly review (AI).

**v2:** "Can I afford it?" chat, statement PDF import, Hindi/Hinglish UI and voice, home screen widget, iOS (if not earlier).

**Later:** shared household budget, Account Aggregator linking, paid plan.

**Not doing:** auto-reading SMS (Play restricts SMS permissions).

## 7. AI features

Rule: AI reads and explains; engine calculates. Every AI output is a structured entry checked by zod and confirmed by the user, or plain words over engine output.

| Feature | Version |
| --- | --- |
| Smart quick add | v1 |
| Auto category | v1.1 |
| Paste SMS / UPI message | v1.1 |
| Receipt / screenshot scan | v1.1 |
| Monthly review | v1.1 |
| Can I afford it? | v2 |
| Bill detection | v2 |
| Voice entry Hindi / Hinglish | v2 |
| Smart nudges (rules, no AI) | v1 |

Provider: small fast model (Gemini Flash/Flash-Lite or Claude Haiku) behind one server-side `ai` service. Free tiers that train on data only while Shahid is the sole tester; paid tier with hard cap before real users. Send only amounts, merchants, dates. Per-user daily limit (e.g. 30 calls) and monthly budget alert. Key only on the server.

## 8. Architecture

```
repo/
  apps/mobile     Expo app (Android + iOS)
  apps/api        Backend API (Hono or Fastify, Node, TypeScript)
  apps/web        Next.js: landing page, privacy policy, delete-account page
  packages/engine The money engine + its tests
  packages/shared zod schemas and types used by app and API
```

Tooling: pnpm workspaces + Turborepo.

| Layer | Choice |
| --- | --- |
| Mobile | Expo (latest SDK), Expo Router, TypeScript |
| Mobile UI | NativeWind or Tamagui |
| Server data | TanStack Query |
| Local state | Zustand |
| Forms | react-hook-form + zod (shared schemas) |
| Local storage | expo-secure-store (tokens), MMKV or SQLite (offline cache) |
| Notifications | expo-notifications (local first) |
| Backend | Hono or Fastify, Prisma, zod |
| Database | Neon PostgreSQL |
| Auth | Clerk |
| AI | Server-side `ai` service |
| Errors | Sentry |
| Analytics | PostHog |
| Builds | EAS Build + EAS Submit |
| API hosting | Railway, Render or Fly.io, Singapore region (pick at build time) |

Free-tier limits not checked; check each pricing page on signup day.

**Key flows**

- Auth: app signs in with Clerk, sends `Authorization: Bearer <token>`, API verifies and maps to `user.id`. Never accept `userId` from the client.
- Plan: API loads user data, runs `packages/engine`, returns plan. App caches it and can run the engine locally offline.
- Offline entries: saved locally with client-generated id, synced idempotently.
- AI quick add: app sends text, API calls model, zod validates JSON, returns draft, user confirms.

**DB changes for v1 (additive)**

- `Account` and `accountId` on Event
- `Category` and `categoryId` on Event
- `UserSettings`: buffer, spending floor, holiday region
- `Holiday` (per region, plus user custom)
- `clientId` on Event for offline sync
- `AiUsage` (user, day, count)
- `deletedAt` handling for account deletion

## 9. Design phase

1. Write the 5 core user stories (one line each).
2. Look at 3 or 4 money apps; note good and bad patterns. Copy patterns, never looks.
3. Low-fi wireframes: Onboarding (4 steps), Home, Quick add sheet, Bills, Goals, Entry history, Settings, Delete account.
4. Style basics: one brand colour, one font, light and dark mode, big numbers for money, colour + text for warnings.
5. High-fi mockups of Home and Onboarding only.
6. Clickable prototype, test with 5 friends.

Store assets at the same time: icon 1024x1024, Play feature graphic 1024x500, 4 to 6 screenshots per store, short and long description.

## 10. Roadmap

Timeline assumes [X] hours a week. Targets, not promises.

| Phase | When | What | Done when |
| --- | --- | --- | --- |
| 0. Prep | to 10 Dec | Name, user stories, wireframes. No heavy coding (Fixora demo) | Name + wireframes |
| 1. Foundation | 11 to 31 Dec | Monorepo, engine to `packages/engine` (tests pass), CI, lint, API skeleton with Clerk, DB migrations | Tests green in CI; login via API |
| 2. Backend v1 | Jan wk 1-2 | All REST routes, onboarding API, settings, holidays, rate limits, user-isolation tests, account deletion | Every v1 feature callable via API, tested |
| 3. Mobile v1 | Jan wk 3 to Feb wk 2 | Onboarding, home, quick add, bills, goals, settings, offline cache, reminders | Shahid uses it daily |
| 4. AI v1 | Feb wk 3-4 | Smart quick add, usage limits, cost alerts | Works on 50 real entries; wrong ones caught at confirm |
| 5. Hardening | Early Mar | Sentry, analytics, security checklist, privacy policy, store assets | Checklist done |
| 6. Closed test | Mar (14+ days) | Play closed test, 12+ testers | Production access granted |
| 7. Android launch | Late Mar / Apr | Release + marketing | Live on Play Store |
| 8. v1.1 + iOS | Apr to May | v1.1, Apple account, TestFlight, review | Live on App Store |

Every feature on its own branch with a PR.

## 11. Quality tools

On every PR: GitHub Actions CI (typecheck, lint, tests), CodeRabbit (paid for private, check), SonarCloud (free for public, check), Dependabot + CodeQL, Codecov.
Laptop: ESLint + Prettier (or Biome), TS strict, Husky + lint-staged, Vitest, React Native Testing Library, Maestro E2E.
After launch: Sentry, Play pre-launch report, PostHog.
Gates: engine coverage above 90%, every API route has a user-isolation test, no merge with failing CI.

## 12. Security, privacy, DPDP

Checklist: HTTPS only; tokens in secure storage; short-lived access + refresh; logout everywhere; rate limits on auth and AI; every query scoped by `user.id` with tests; zod everywhere; secrets in host env vars; separate dev and prod DBs; daily backups + one tested restore; optional biometric app lock; no personal data in logs or Sentry; real account deletion + web page for it.

DPDP: Rules notified 13 Nov 2025, most obligations from 13 May 2027. Build in: clear notice at sign-up, easy consent withdrawal and deletion, collect only what is needed (no phone, contacts, SMS), breach response note, know data region and processors. Get a one-time legal review before monetising or a few thousand users.

Add "budgeting tool, not financial advice" in app and listing.

## 13. Store requirements

Google Play: US$25 once; personal accounts need closed test with 12+ testers for 14 days; financial features declaration; data safety form; in-app + web account deletion; privacy policy URL; content rating, 18+, reviewer demo login; current target API level; declare AI features.

Apple: US$99/year, enroll early via Apple Developer app; EAS builds in cloud but testing needs iPhone or Mac [yes/no]; Sign in with Apple if Google login offered (verify); in-app deletion, privacy labels, demo account; TestFlight.

Both: honest screenshots and descriptions, no keyword stuffing.

## 14. Budget

One-time/yearly: Play US$25 (~₹2,200), domain ~₹800 to ₹1,500/yr, Apple US$99/yr (~₹8,500) only for iOS, design ₹0.
Monthly while Shahid is main user: about ₹0 to ₹800 (EAS free, DB free tier, API host ₹0 to ₹500, Clerk free, AI capped ₹0 to ₹300, monitoring free tiers).
Set a spending alert on every paid service on day one.

## 15. Marketing

Before launch: landing page with waitlist, build in public on LinkedIn/X, recruit 20+ testers (keep 12+ active with WhatsApp group), short Hinglish reels.
Launch week: honest Play listing with natural keywords, Reddit personal finance India and Product Hunt (follow rules), ask testers for reviews.
After: payday reminder for retention, shareable safe-to-spend card (no amounts unless chosen), watch sign-ups / day-7 retention / WAU, talk to 5 users a month.
Money later: free core forever, optional Pro. Never sell data, never push loans.

## 16. Risks

| Risk | Response |
| --- | --- |
| Burnout (night shift + Fixora + this) | Small v1, fixed weekly hours |
| Can't keep 12 testers for 14 days | Recruit 20, WhatsApp group, daily tasks |
| AI gives wrong entry | User confirms; engine does maths |
| Free tiers change | Vendors behind one module; spending alerts |
| Apple enrollment trouble | Start early |
| Store rejection | Follow section 13 |

Open: app in Shahid's words, hours per week, iPhone/Mac, domain, repo public or private.
