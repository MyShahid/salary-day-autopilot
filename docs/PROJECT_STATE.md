# PROJECT_STATE: Spendura

Last updated: 20 Nov 2026
Current phase: Phase 1: Survey (report saved, review pending)
Source of truth: this file in the repo. The claude.ai Project copy is a mirror for phase-gate chats.

## What it is
Mobile app (Android first, then iOS) for salaried people in India. Tells them what is safe to spend until the next salary and explains every decision in plain words. Started as "Salary Day Autopilot" at the MedaVida AI Hackathon (31 Oct 2026). Shahid is the first user.

## Decisions
- Name: Spendura (working name). Store, domain and trademark checks pending.
- Mobile: Expo React Native. Backend: separate TypeScript API (Hono or Fastify) + Prisma.
- Auth: Clerk. DB: Neon PostgreSQL, AWS Singapore; API host in Singapore too.
- Money engine: move src/lib/engine to packages/engine, shared by app and API.
- AI reads input and explains results. The engine does all maths.
- Business: free at launch, paid later. Core safe-to-spend free forever. Entitlement checks from day one.
- MedaVida: written permission not needed (Shahid's call). Repo private. Re-read contract Sections 3 and 13 before public launch.
- Work order: Survey, Design, Shahid approves, Development.
- 20 Nov 2026: work moves into Claude CLI. Loop: /next, /do, /audit (fresh subagent), /ship. Reports live in docs/, not pasted into chat. All output in short English. Chat Claude only for phase gates and "do not push" audits.

## Known fixes needed (from planning, READ unless marked)
- Cookie auth will not work for mobile.
- Writes go through Server Actions.
- Sign-up fills the account with fake sample data.
- Holidays hardcoded. Buffer and spending floor fixed values.
- No rate limiting. No CI.
- No password reset or account deletion (INFERRED from grep).

## Done log
- 15 Nov: planning done, plan doc written.
- 20 Nov: full survey run, saved to docs/reports/000-survey.md. Workflow kit added (CLAUDE.md, skills, auditor agent, settings).
- 20 Nov: task 001 accepted (CLAUDE.md Commands and Gotchas filled). Audit: looks good.

## Next step
1. Task 001 approved: docs/tasks/001-fill-claude-md.md. Next: /do 001, /clear, /audit 001.
   When /next accepts 001, make TWO local commits on branch task/001-fill-claude-md (Shahid, 20 Nov):
   a. "Add Claude workflow kit": .claude/, docs/PLAN.md, docs/PROJECT_STATE.md, docs/reports/000-*.md, docs/audits/.gitkeep, docs/reports/.gitkeep.
   b. "Fill CLAUDE.md Commands and Gotchas from the survey (task 001)": CLAUDE.md, docs/tasks/001-fill-claude-md.md, docs/reports/001-*.md, docs/audits/001.md.
   Stay on this branch. Never push.
2. Shahid pastes the survey's 15-line summary into the claude.ai Project chat to confirm the Survey phase.
3. Then Design phase: /next plans the first design task from PLAN.md section 9.

## Open items for Shahid
- [ ] App in his own words (2-3 lines)
- [ ] Hours per week: [X]
- [ ] iPhone or Mac for iOS testing: [yes / no]
- [ ] Domain check and buy (spendura.app / .in)
