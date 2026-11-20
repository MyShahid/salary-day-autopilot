# Spendura (rebuild of Salary Day Autopilot)
Tells salaried users in India what is safe to spend until the next salary, with every decision in plain words.

## Stack (current repo)
Next.js 15 App Router, React 19, TypeScript strict, Tailwind 4, Prisma 6 + PostgreSQL, zod 4, jose JWT cookie, bcryptjs, Vitest 5.
Target: Expo React Native (Android) + TS API (Hono/Fastify) + Prisma + Clerk + Neon (Singapore); engine in packages/engine.

## Map
src/lib/engine/   pure money engine (no I/O). Tests in __tests__ (57).
src/lib/validation.ts  every zod schema
src/lib/plan-service.ts, settings-service.ts  DB access, all scoped by user id
src/app/api/**    JSON routes; src/app/actions/** server actions
prisma/           schema + 4 migrations

## Run
npm run dev | npm run typecheck | npm test (vitest run)

## Rules
- Every query includes userId from the session (never from the request). Update/delete with { id, userId }; missing = 404.
- Validate every input with zod; return firstErrorMessage() as a 400.
- Money is whole rupees as Int. No paise, no floats.
- Dates are "YYYY-MM-DD" in Asia/Kolkata; `today` is always passed into the engine.
- The engine stays pure: no Prisma, no env, no Date.now().
- Every plan step emits a plain-English Decision sentence; no percentages.

## Safety
- Do not run prisma migrate/db push/studio, seeds or resets, or connect to any DB, unless asked.
- Never open or print .env values.
- Read-only git unless asked; branch before committing.
