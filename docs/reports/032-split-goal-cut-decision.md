# Report 032: Engine: two decisions when a goal ends at ₹0 from both the late hold and a Yes

## Summary
When the late hold and the user's Yes together empty a goal, the plan now makes two "cut" decisions: one to the hold, one to spending money, each with its own short sentence. READ
Hold-only and Yes-only cases unchanged (one decision, full sentence). READ
New test in late.test.ts failed first, passes now; late, plan, next test files and typecheck pass. READ

## Step 0 result
- Branch `task/001-fill-claude-md`, not main. READ
- Uncommitted before the run: docs/PLAN.md (one line: "Split decision rows" decision, 7 Dec), docs/PROJECT_STATE.md (Next step points to task 032), untracked docs/tasks/032-split-goal-cut-decision.md. All are the planning for this task, so not a stop. READ (git diff)
- `git fetch origin` ran; origin/main head is `359d54c Merge branch 'task/001-fill-claude-md'`. READ
- Last commits on the task files: plan.ts and late.test.ts last changed in c9e3310 (task 031). READ
- Task Status was "approved". READ

## Files changed
- packages/engine/src/plan.ts: in the goal branch of "What was set aside", a new branch before the old one pushes two decisions when both `given` and `chosen` are above 0. READ
- packages/engine/src/__tests__/late.test.ts: one new test "hold and a Yes together empty the Laptop goal: two decisions, each says where its money went". READ
- CLAUDE.md: test count 113 to 114. READ
- docs/tasks/032-split-goal-cut-decision.md: Status done-pending-audit. READ
- docs/reports/032-split-goal-cut-decision.md: this report. READ

## Commands run
- `npx vitest run packages/engine/src/__tests__/late.test.ts` (before the code change): 1 failed, 10 passed. READ
  ```
  × hold and a Yes together empty the Laptop goal: two decisions, each says where its money went
  AssertionError: expected [ { kind: 'cut', …(4) } ] to deeply equal [ { kind: 'cut', …(4) }, …(1) ]
  +     "amount": 704000,
  +     "sentence": "Put ₹0 towards your Laptop goal. ₹4,000 less than planned, kept for bills before your late salary on 12 Nov. ₹3,040 less than planned this month, as you chose. It is spread over the months left.",
        "to": "spending",
  Tests  1 failed | 10 passed (11)
  ```
- `npx vitest run packages/engine/src/__tests__/late.test.ts` (after): Tests 11 passed (11). READ
- `npx vitest run packages/engine/src/__tests__/plan.test.ts`: Tests 46 passed (46). READ
- `npx vitest run packages/engine/src/__tests__/next.test.ts`: Tests 12 passed (12). READ
- `npm run typecheck`: `tsc --noEmit`, no errors. READ

## Worked numbers (new test)
- Arjun on 31 Oct, on time: Laptop planned ₹7,040, Spending money ₹0 (existing first late test). READ
- Late to 12 Nov: hold target ₹6,000; spending gives ₹0, so the hold takes ₹6,000 - ₹0 - ₹2,000 Emergency money = ₹4,000 from Laptop, leaving ₹3,040. READ (plan.ts:525)
- Yes of ₹3,040 for this cycle (`cycleStart` from `plan(arjun(), OCT_31).cycle.start`): takes min(₹3,040, ₹3,040) = ₹3,040, Laptop ends at ₹0, Spending money ₹0 + ₹3,040 = ₹3,040. READ (plan.ts:555-557, test passes)
- Hold bucket: target ₹6,000, planned ₹4,000. READ (test)

## Done means
- New test in late.test.ts with Laptop planned 0, exactly two decisions from goal:g1 (`cut` 400000 to hold, `cut` 304000 to spending) with the two exact sentences, hold bucket and Spending money amounts, invariant via fixtures `plan()`: PASS. READ (test uses `toEqual` on the filtered list, so exactly two)
- Test fails before the change (output above) and passes after: PASS. READ
- No existing test edited; hold-only and Yes-only unchanged: PASS. late.test.ts partial-hold test (cut 144000 to hold) and plan.test.ts Yes-only tests pass unedited; the diff of late.test.ts only adds lines. READ
- Verify commands (late, plan, next, typecheck): PASS. READ

## Found, not fixed
- In the split case the goal's full sentence ("Put ₹0 towards ...") is still built and then dropped. Harmless, a few wasted string joins. READ
- The task file gave the "Split decision rows" sentences as decided, but the PLAN line says "Exact wording picked by Claude (Shahid can change it)". Shahid may want to see the two rows on the phone. READ (PLAN.md)

## Could not verify
- How the two rows look on Home in apps/mobile (no app change in this task; homeFromEngine.ts shows each decision as a row, so two rows are expected). INFERRED
- Full suite not run (not allowed without asking). The other 4 test files were not run. INFERRED that they are not affected, since only the split branch changed.
