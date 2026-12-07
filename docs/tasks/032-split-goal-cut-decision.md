# 032: Engine: two decisions when a goal ends at ₹0 from both the late hold and a Yes
Type: small change
Goal: When the late-salary hold and the user's Yes together empty a goal, the plan makes two "cut" decisions (one to the hold, one to spending money) instead of one that says all of it went to spending money. Failing test first.

Context facts:
- Decision (Shahid, 7 Dec, docs/PLAN.md section 6, "Split decision when a goal ends at ₹0..."): own small task right after 031, before "goal too big" and Move date. Example: iPhone ₹3,000 this month, hold takes ₹1,000, Yes takes ₹2,000: today one "cut" decision says ₹3,000 went to spending money; the fix makes two decisions, ₹1,000 to the hold and ₹2,000 to spending money. "Buckets and the sentence are already right." Engine change, failing test first. READ
- Today's code, packages/engine/src/plan.ts:603-606 (goal branch of "What was set aside"): READ
  ```ts
  if (b.planned === 0 && given + chosen > 0) {
    reserveDecisions.push({ kind: "cut", amount: given + chosen, from: b.id, to: chosen > 0 ? "spending" : "hold", sentence });
    continue;
  }
  ```
  `given` = `goalTakes.get(b)` (late hold, from goal), `chosen` = `userCuts.get(b)` (the Yes). The sentence is built just above it and already names both parts: "Put ₹0 towards your Laptop goal. ₹X less than planned, kept for bills before your late salary on 12 Nov. ₹Y less than planned this month, as you chose. It is spread over the months left." READ (plan.ts:590-602)
- Order in plan.ts: late hold runs first (plan.ts:517-545), then the Yes (plan.ts:548-562) takes `min(amount, b.planned)` of what the hold left. READ
- Decision type (types.ts:120): `{ kind, amount, from, to, sentence }`; `checkInvariant` (invariant.ts:60) rejects a decision amount that is not a positive safe integer, so a 0-amount decision must never be pushed. READ
- The app shows every decision as a row with its sentence (apps/mobile/src/data/homeFromEngine.ts:96-100). So if both new decisions carry the full sentence, Home shows it twice. READ
- Test setup to reuse, packages/engine/src/__tests__/late.test.ts: `OCT_31 = "2026-10-31"`, `LATE = "2026-11-12"`, `withProfile(extra)`, fixtures `arjun, bucket, ev, plan` from ./fixtures. First test: with `nextSalaryDate: LATE` on 31 Oct, the hold takes ₹4,000 from Laptop (planned ₹7,040 on time, ₹3,040 after the hold; `goal:g1`). READ
- `goalCuts` entry shape: `{ goalId, amount (paise, whole, > 0), cycleStart }`; only applied when `cycleStart === cycle.start`. Get the right `cycleStart` from `plan(input, OCT_31).cycle.start` in the test, do not guess it. READ (types.ts, plan.ts:551)
- Existing tests that must still pass unchanged: late.test.ts partial-hold test expects `{ kind: "cut", amount: 144000, to: "hold", sentence: ... }` from goal:g1 (hold only); plan.test.ts "Applying the goal suggestion" b and e expect one cut to "spending" (Yes only). READ
- Money is whole paise Int. Engine test count today 113 (CLAUDE.md Commands). READ

Planned change:
- In that branch, push one decision per part that is above 0: `{ kind: "cut", amount: given, to: "hold" }` then `{ kind: "cut", amount: chosen, to: "spending" }`, both `from: b.id`. Hold-only and Yes-only cases stay exactly as today.
- Sentence, decided (Shahid, 7 Dec, PLAN section 6 "Split decision rows"): each row says where its money went, no repeated goal sentence. Only in the split case (both `given` and `chosen` above 0):
  - Hold row: `${rs(given)} from your ${b.name} goal kept for bills before your late salary on ${lateDate}.` e.g. "₹4,000 from your Laptop goal kept for bills before your late salary on 12 Nov."
  - Spending row: `${rs(chosen)} from your ${b.name} goal moved to spending money, as you chose.` e.g. "₹3,040 from your Laptop goal moved to spending money, as you chose."
  - `rs` and `lateDate` already exist in plan.ts (`lateDate` = `fmt(hold.salaryDate)`, plan.ts:546). READ
  - Hold-only and Yes-only ₹0 cases keep today's one decision and full sentence.

Files likely touched:
- packages/engine/src/plan.ts
- packages/engine/src/__tests__/late.test.ts (one new test)
- CLAUDE.md (test count 113 to 114)
- docs/reports/032-split-goal-cut-decision.md

Done means:
- New test in late.test.ts: Arjun on 31 Oct, salary late to 12 Nov, plus a Yes of ₹3,040 (304000) less into Laptop for this cycle. Expects Laptop planned 0; exactly two decisions from goal:g1: `{ kind: "cut", amount: 400000, to: "hold" }` and `{ kind: "cut", amount: 304000, to: "spending" }`, with exactly the two sentences above ("₹4,000 from your Laptop goal kept for bills before your late salary on 12 Nov." and "₹3,040 from your Laptop goal moved to spending money, as you chose."); hold bucket and Spending money amounts as the plan gives (written in the test, worked out in the report); `checkInvariant` passes (via fixtures `plan()`).
- The test fails before the change (paste the output) and passes after.
- No existing test edited. Hold-only and Yes-only decisions unchanged.
- Verify with: `npx vitest run packages/engine/src/__tests__/late.test.ts`, `npx vitest run packages/engine/src/__tests__/plan.test.ts`, `npx vitest run packages/engine/src/__tests__/next.test.ts`, `npm run typecheck`.

Out of scope:
- Bucket amounts, the goal sentence text outside the split case, the hold sentence, next.ts, goalSuggestion (audit 030 finding 1).
- "Goal too big" message and Move date (next task).
- Any app (apps/mobile) change.

Safety notes: engine logic change, so the failing test comes first. No DB, no migrations, no installs, no secrets. Do not run the full suite; run single test files.

Status: accepted
