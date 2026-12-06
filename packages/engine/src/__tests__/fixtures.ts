import { buildSampleData } from "./sample-data";
import { buildPlan } from "../plan";
import { checkInvariant } from "../invariant";
import type { Bucket, EngineEvent, EventType, Plan, PlanInput } from "../types";

/** Sample data is in whole rupees; the engine takes whole paise. */
const paise = (rupees: number) => rupees * 100;

/** Arjun's sign-up sample data (the same data new accounts get), as engine input in paise. */
export function arjun(events: EngineEvent[] = []): PlanInput {
  const s = buildSampleData(new Date("2026-10-31T10:00:00Z"));
  const p = s.profile.create;
  return {
    profile: { ...p, salaryAmount: paise(p.salaryAmount), currentBalance: paise(p.currentBalance) },
    bills: s.bills.create.map((b, i) => ({ id: `b${i + 1}`, dueMonth: null, ...b, amount: paise(b.amount) })),
    incomes: s.incomes.create.map((x, i) => ({ id: `i${i + 1}`, ...x, amount: paise(x.amount) })),
    goals: s.goals.create.map((g, i) => ({
      id: `g${i + 1}`,
      ...g,
      targetAmount: paise(g.targetAmount ?? 0), // sample Laptop goal always has a target
      savedAmount: paise(g.savedAmount),
    })),
    events,
  };
}

export const ev = (type: EventType, amount: number, date: string, note?: string): EngineEvent => ({ type, amount, date, note });

/** Builds the plan and asserts the invariant, so every scenario is checked. */
export function plan(input: PlanInput, today: string | Date): Plan {
  const p = buildPlan(input, today);
  checkInvariant(p);
  return p;
}

export function bucket(p: Plan, name: string): Bucket {
  const b = p.buckets.find((x) => x.name === name);
  if (!b) throw new Error(`No bucket named ${name}`);
  return b;
}
