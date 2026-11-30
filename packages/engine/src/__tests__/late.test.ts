import { describe, expect, it } from "vitest";
import { checkInvariant } from "../invariant";
import { buildNextSalaryPlan } from "../next";
import type { EngineProfile, PlanInput } from "../types";
import { arjun, bucket, ev, plan } from "./fixtures";

// 31 Oct 2026: this cycle ends Fri 6 Nov, but the salary is late until Thu 12 Nov.
// Money sent home (₹5,000) and Phone and internet (₹1,000) are due 10 Nov, before it lands.
const OCT_31 = "2026-10-31";
const LATE = "2026-11-12";

function withProfile(extra: Partial<EngineProfile>, base: PlanInput = arjun()): PlanInput {
  return { ...base, profile: { ...base.profile, ...extra } };
}

describe("Late salary takes this month's money for bills due before it", () => {
  it("no spending money left, so ₹4,000 comes from the Laptop goal and Emergency money pays the rest", () => {
    const onTime = plan(arjun(), OCT_31);
    const input = withProfile({ nextSalaryDate: LATE });
    const late = plan(input, OCT_31);

    expect(onTime.safeToSpendToday).toBe(0); // no spending floor: spending money is 0
    expect(bucket(onTime, "Laptop").planned).toBe(704000);
    expect(bucket(late, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 400000 });
    expect(bucket(late, "Laptop").planned).toBe(304000); // ₹4,000 less than on time
    expect(bucket(late, "Emergency money").planned).toBe(200000); // not moved
    expect(bucket(late, "Spending money").planned).toBe(0);
    expect(late.safeToSpendToday).toBe(0);
    expect(late.money.available).toBe(onTime.money.available);

    expect(late.decisions.find((d) => d.to === "hold")?.sentence).toBe(
      "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹4,000 from your Laptop goal. Your Emergency money pays the other ₹2,000.",
    );
    expect(late.decisions.find((d) => d.to === "goal:g1")?.sentence).toBe(
      "Put ₹3,040 towards your Laptop goal. ₹4,000 less than planned, kept for bills before your late salary on 12 Nov.",
    );

    const n = buildNextSalaryPlan(input, OCT_31);
    checkInvariant(n.plan);
    expect(n.plan.warnings.some((w) => w.includes("short for"))).toBe(false);
    expect(n.carryIn).toBe(0); // Emergency money paid the last ₹2,000
  });

  it("goal money smaller than the gap: partial hold, and the next plan warns the smaller gap", () => {
    // Balance ₹27,000 on 31 Oct: bills ₹23,560 and Emergency money ₹2,000 leave ₹1,440 for the Laptop goal.
    const input = withProfile({ currentBalance: 2700000, balanceAsOf: OCT_31, nextSalaryDate: LATE });
    const without = plan(withProfile({ currentBalance: 2700000, balanceAsOf: OCT_31 }), OCT_31);
    const p = plan(input, OCT_31);

    expect(bucket(without, "Laptop").planned).toBe(144000);
    expect(bucket(without, "Spending money").planned).toBe(0);
    expect(bucket(p, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 144000 });
    expect(bucket(p, "Laptop").planned).toBe(0);
    expect(p.decisions.find((d) => d.to === "hold" && d.kind === "reserve")?.sentence).toBe(
      "Kept ₹1,440 towards the ₹6,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹1,440 from your Laptop goal. Your Emergency money pays ₹2,000 more.",
    );
    expect(p.decisions.find((d) => d.from === "goal:g1")).toMatchObject({
      kind: "cut",
      amount: 144000,
      to: "hold",
      sentence: "Put ₹0 towards your Laptop goal. ₹1,440 less than planned, kept for bills before your late salary on 12 Nov.",
    });

    const n = buildNextSalaryPlan(input, OCT_31);
    checkInvariant(n.plan);
    // ₹6,000 - ₹1,440 held - ₹2,000 Emergency money = ₹2,560
    expect(n.plan.warnings[0]).toBe("₹6,000 due on 10 Nov but salary comes 12 Nov. You'll be ₹2,560 short for 2 days.");
  });

  it("Keep goal money: no hold, Laptop unchanged, the next plan is ₹4,000 short", () => {
    const onTime = plan(arjun(), OCT_31);
    const input = withProfile({ nextSalaryDate: LATE, lateSalaryKeepGoals: true });
    const late = plan(input, OCT_31);

    expect(late.buckets.some((b) => b.kind === "hold")).toBe(false);
    expect(bucket(late, "Laptop").planned).toBe(bucket(onTime, "Laptop").planned);
    expect(late.decisions.filter((d) => d.to === "hold")).toEqual([]);

    const n = buildNextSalaryPlan(input, OCT_31);
    checkInvariant(n.plan);
    expect(n.plan.warnings[0]).toBe("₹6,000 due on 10 Nov but salary comes 12 Nov. You'll be ₹4,000 short for 2 days.");
  });

  it("spending money covers part and the goal the rest", () => {
    // Balance ₹36,000 on 31 Oct: ₹2,440 spending money, Laptop ₹8,000.
    const input = withProfile({ currentBalance: 3600000, balanceAsOf: OCT_31, nextSalaryDate: LATE });
    const without = plan(withProfile({ currentBalance: 3600000, balanceAsOf: OCT_31 }), OCT_31);
    const p = plan(input, OCT_31);

    expect(bucket(without, "Spending money").planned).toBe(244000);
    expect(bucket(without, "Laptop").planned).toBe(800000);
    expect(bucket(p, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 400000 });
    expect(bucket(p, "Spending money").planned).toBe(0);
    expect(bucket(p, "Laptop").planned).toBe(644000);
    expect(p.decisions.find((d) => d.to === "hold")?.sentence).toBe(
      "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹2,440 of this month's spending money and ₹1,560 from your Laptop goal. Your Emergency money pays the other ₹2,000.",
    );
    expect(p.decisions.find((d) => d.to === "goal:g1")?.sentence).toBe(
      "Put ₹6,440 towards your Laptop goal. ₹1,560 less than planned, kept for bills before your late salary on 12 Nov.",
    );

    const n = buildNextSalaryPlan(input, OCT_31);
    checkInvariant(n.plan);
    expect(n.plan.warnings.some((w) => w.includes("short for"))).toBe(false);
  });

  it("holds the full amount when there's enough, and the next plan pays from it", () => {
    const input = withProfile({ currentBalance: 6000000, balanceAsOf: OCT_31, nextSalaryDate: LATE });
    const without = plan(withProfile({ currentBalance: 6000000, balanceAsOf: OCT_31 }), OCT_31);
    const p = plan(input, OCT_31);

    expect(bucket(without, "Spending money").planned).toBe(2644000);
    expect(bucket(p, "Kept for bills before late salary").planned).toBe(600000);
    expect(bucket(p, "Spending money").planned).toBe(2044000);
    expect(without.safeToSpendToday).toBe(440666); // floor(2644000 / 6)
    expect(p.safeToSpendToday).toBe(340666); // floor(2044000 / 6)
    expect(p.decisions.find((d) => d.to === "hold")?.sentence).toBe(
      "Kept ₹6,000 of this month's spending money for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov.",
    );

    const n = buildNextSalaryPlan(input, OCT_31);
    checkInvariant(n.plan);
    expect(n.carryIn).toBe(200000); // buffer untouched
    expect(n.plan.warnings.some((w) => w.includes("short for"))).toBe(false);
    expect(bucket(n.plan, "Money sent home").target).toBe(0);
    expect(bucket(n.plan, "Phone and internet").target).toBe(0);
  });

  it("a logged expense can't use the money held for those bills", () => {
    const input = withProfile(
      { currentBalance: 6000000, balanceAsOf: OCT_31, nextSalaryDate: LATE },
      arjun([ev("expense", 2000000, OCT_31, "Phone repair")]),
    );
    const p = plan(input, OCT_31);
    expect(bucket(p, "Kept for bills before late salary")).toMatchObject({ planned: 600000, spent: 0, left: 600000 });
    expect(bucket(p, "Spending money")).toMatchObject({ planned: 2044000, spent: 2000000 });
    expect(bucket(p, "Emergency money").spent).toBe(0);
  });

  it("on-time salary: no hold bucket, nothing changes", () => {
    const p = plan(withProfile({ nextSalaryDate: "2026-11-06" }), OCT_31);
    expect(p.buckets.some((b) => b.kind === "hold")).toBe(false);
    expect(p.safeToSpendToday).toBe(0);
  });
});
