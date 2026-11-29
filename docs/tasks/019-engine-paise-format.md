# 019: Engine paise, part 1: a paise money formatter, tests first
Type: implementation
Goal: Add `formatPaise(paise)` and `floorToRupees(paise)` to src/lib/engine/format.ts with tests written first, without changing `formatRupees` or any caller, as the first step of moving the engine to whole paise.

Context facts:
- Why: Paise decision (Shahid, 26 Nov): money is exact to the paisa everywhere, stored and calculated as whole paise (Int, never floats) in DB, API and engine. Needs an engine task (all money fields and all 57 tests move to paise, tests first), new display rules (show paise only when not .00, e.g. ₹500.37 and ₹640), and a Hermes check of `Intl.NumberFormat('en-IN')` with 2 decimals. READ (docs/PLAN.md section 6, "Paise")
- Big Safe to spend number shows whole rupees rounded down (₹640, not ₹640.25) so it never promises money that is not there; rows and entries show exact paise. Confirmed by Shahid 26 Nov. READ (docs/PLAN.md section 6)
- Order (Shahid, 29 Nov): engine check (018, done), then paise in the engine (tests first), then paise on screen, then engine runs in the app. READ (docs/PLAN.md section 6, "Task order decided")
- Why split: the full paise move touches validate.ts, format.ts, plan.ts, next.ts, invariant.ts, types.ts, 5 test files plus fixtures.ts (which reads rupee sample data), and the web app callers (formatRupees is used in 28 places in src; src/lib/plan-service.ts passes DB rupee rows straight into the engine). Over 10 files. This task is the first, additive part only. READ (grep, wc)
- Today's formatter, src/lib/engine/format.ts:5-13 (READ):
  ```ts
  export function formatRupees(amount: number): string {
    const sign = amount < 0 ? "-" : "";
    const digits = String(Math.abs(Math.trunc(amount)));
    if (digits.length <= 3) return `${sign}₹${digits}`;
    const lastThree = digits.slice(-3);
    const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    return `${sign}₹${rest},${lastThree}`;
  }
  ```
  It uses no Intl, only string work, so a paise version written the same way needs no Hermes Intl check. INFERRED
- Existing tests: `describe("formatRupees")` in src/lib/engine/__tests__/dates.test.ts:67-74 (₹500, ₹45,000, ₹1,20,000, ₹1,00,00,000). Test style: `import { describe, expect, it } from "vitest";`, relative imports `../format`. READ
- format.ts also has `formatDate` (lines 15-22). Keep it unchanged. READ
- Engine files import only each other; format.ts imports only `./dates`. READ
- Mobile app has its own apps/mobile/src/lib/money.ts (`formatRupees` with Intl, whole rupees). Not touched here; "paise on screen" is a later task. READ
- docs/design/style-basics.md "Money numbers" rule 3 says no decimals ever; PLAN says it stays until the paise tasks. Not changed in this task. READ

What to build:
- `formatPaise(paise: number): string` in src/lib/engine/format.ts. Input is whole paise (integer). Output: ₹ prefix, Indian grouping on the rupee part (same as formatRupees), and ".PP" only when the paise part is not 00. Negative gives a leading "-" like formatRupees. Examples the tests must cover:
  - 50037 -> "₹500.37"
  - 64000 -> "₹640"
  - 35090 -> "₹350.90" (keeps the trailing 0)
  - 70682 -> "₹706.82" (AirFiber)
  - 5 -> "₹0.05"
  - 0 -> "₹0"
  - 12000050 -> "₹1,20,000.50"
  - 1000000000 -> "₹1,00,00,000"
  - -15100 -> "-₹151"
- `floorToRupees(paise: number): number`: whole rupees rounded down, for the big Safe to spend number. 64025 -> 640, 64000 -> 640, 99 -> 0, 0 -> 0. For negative input return 0 (Safe to spend is never negative, plan.ts:608 uses Math.max(0, ...)). INFERRED rule, state it in the report.
- Non-integer input: decide by test. Suggested: round to the nearest paisa first (Math.round), matching validate.ts which rounds money and warns (validate.ts:87-90). State the choice in the report.

Files likely touched:
- src/lib/engine/__tests__/format.test.ts (new)
- src/lib/engine/format.ts
- docs/reports/019-engine-paise-format.md (new)

Done means:
- format.test.ts written first and run once failing (formatPaise and floorToRupees not exported). Paste the failing output.
- formatPaise and floorToRupees added; every example above passes.
- formatRupees and formatDate unchanged (git diff shows only additions in format.ts).
- No other src or apps file changed.
- Verify with: `npx vitest run src/lib/engine/__tests__/format.test.ts`, `npx vitest run src/lib/engine/__tests__/dates.test.ts` (old formatRupees tests still pass), and `npm run typecheck`.

Out of scope:
- Changing formatRupees, validate.ts, plan.ts, next.ts, invariant.ts, types.ts or any engine test except the new file.
- Moving engine money to paise (next part).
- Web app callers, plan-service, DB columns, migrations.
- apps/mobile money.ts and style-basics.md.
- Full test suite.

Safety notes: Engine file change, but additive only, tests first. No DB, no migration, no seed, no secrets.
Status: approved
