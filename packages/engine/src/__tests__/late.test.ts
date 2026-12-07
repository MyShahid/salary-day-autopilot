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
    expect(n.plan.decisions.filter((d) => d.from === "this_cycle").map((d) => d.sentence)).toEqual([
      "Pay Money sent home (₹5,000, due 10 Nov) from this month's spending money, Laptop goal money and Emergency money, because your salary comes on 12 Nov.",
      "Pay Phone and internet (₹1,000, due 10 Nov) from this month's Emergency money, because your salary comes on 12 Nov.",
    ]);
  });

  it("lateHold records where the held money came from, only when the hold takes money", () => {
    expect(plan(arjun(), OCT_31).lateHold).toBeUndefined();
    expect(plan(withProfile({ nextSalaryDate: LATE, lateSalaryKeepGoals: true }), OCT_31).lateHold).toBeUndefined();
    expect(plan(withProfile({ nextSalaryDate: LATE }), OCT_31).lateHold).toEqual({
      fromSpending: 0,
      fromGoals: [{ goalId: "g1", name: "Laptop", amount: 400000 }],
    });
  });

  it("two goals give money: the split adds up to the hold, and the next plan names both goals", () => {
    const base = arjun();
    const bike = { id: "g2", name: "Bike", targetAmount: 1800000, savedAmount: 0, deadline: "2027-01-01" };
    const input = withProfile({ nextSalaryDate: LATE }, { ...base, goals: [...base.goals, bike] });
    const p = plan(input, OCT_31);
    const held = bucket(p, "Kept for bills before late salary");
    const split = p.lateHold!.fromSpending + p.lateHold!.fromGoals.reduce((t, g) => t + g.amount, 0);
    expect(split).toBe(held.left);
    expect(p.lateHold).toEqual({
      fromSpending: 0,
      fromGoals: [
        { goalId: "g1", name: "Laptop", amount: 104000 }, // latest deadline gives first
        { goalId: "g2", name: "Bike", amount: 296000 },
      ],
    });

    const n = buildNextSalaryPlan(input, OCT_31);
    checkInvariant(n.plan);
    expect(n.plan.decisions.filter((d) => d.from === "this_cycle").map((d) => d.sentence)).toEqual([
      // Two "and"s kept on purpose (Shahid, 2 Dec: "Leave as is").
      "Pay Money sent home (₹5,000, due 10 Nov) from this month's Laptop and Bike goal money and Emergency money, because your salary comes on 12 Nov.",
      "Pay Phone and internet (₹1,000, due 10 Nov) from this month's Emergency money, because your salary comes on 12 Nov.",
    ]);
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

  it("hold and a Yes together empty the Laptop goal: two decisions, each says where its money went", () => {
    const cycleStart = plan(arjun(), OCT_31).cycle.start;
    const input = withProfile({ nextSalaryDate: LATE, goalCuts: [{ goalId: "g1", amount: 304000, cycleStart }] });
    const p = plan(input, OCT_31);

    // Laptop ₹7,040 on time: the hold takes ₹4,000, the Yes takes the other ₹3,040.
    expect(bucket(p, "Laptop").planned).toBe(0);
    expect(bucket(p, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 400000 });
    expect(bucket(p, "Spending money").planned).toBe(304000);
    expect(p.decisions.filter((d) => d.from === "goal:g1")).toEqual([
      {
        kind: "cut",
        amount: 400000,
        from: "goal:g1",
        to: "hold",
        sentence: "₹4,000 from your Laptop goal kept for bills before your late salary on 12 Nov.",
      },
      {
        kind: "cut",
        amount: 304000,
        from: "goal:g1",
        to: "spending",
        sentence: "₹3,040 from your Laptop goal moved to spending money, as you chose.",
      },
    ]);
  });

  it("on-time salary: no hold bucket, nothing changes", () => {
    const p = plan(withProfile({ nextSalaryDate: "2026-11-06" }), OCT_31);
    expect(p.buckets.some((b) => b.kind === "hold")).toBe(false);
    expect(p.safeToSpendToday).toBe(0);
  });
});

describe("Late salary hold with a monthly saving goal", () => {
  it("the monthly goal gives first, the dated Laptop goal keeps its money", () => {
    // ₹50,000 salary on 31 Oct: bills and Emergency money ₹37,960, Laptop ₹8,000 (₹48,000 over 6 paydays),
    // Savings gets the last ₹4,040, no spending money. The ₹4,000 kept back comes all from Savings.
    const savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 };
    const base = arjun();
    base.goals = [savings, base.goals[0]];
    base.profile = { ...base.profile, salaryAmount: 5000000 };
    const onTime = plan(base, OCT_31);
    const late = plan(withProfile({ nextSalaryDate: LATE }, base), OCT_31);

    expect(bucket(onTime, "Laptop").planned).toBe(800000);
    expect(bucket(onTime, "Savings").planned).toBe(404000);
    expect(bucket(onTime, "Spending money").planned).toBe(0);
    expect(bucket(late, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 400000 });
    expect(bucket(late, "Savings").planned).toBe(4000);
    expect(bucket(late, "Laptop").planned).toBe(800000);
    expect(late.lateHold).toEqual({ fromSpending: 0, fromGoals: [{ goalId: "s1", name: "Savings", amount: 400000 }] });
    expect(late.decisions.find((d) => d.to === "hold")?.sentence).toBe(
      "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹4,000 from your Savings goal. Your Emergency money pays the other ₹2,000.",
    );
  });

  it("user order Savings 1, Laptop 2: Savings is funded in full, the hold comes from Laptop", () => {
    // Same ₹12,040 for goals: Savings ₹5,000 first, Laptop the other ₹7,040. The ₹4,000 kept back comes from Laptop.
    const base = arjun();
    base.goals = [
      { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0, priority: 1 },
      { ...base.goals[0], priority: 2 },
    ];
    base.profile = { ...base.profile, salaryAmount: 5000000 };
    const onTime = plan(base, OCT_31);
    const late = plan(withProfile({ nextSalaryDate: LATE }, base), OCT_31);

    expect(bucket(onTime, "Savings").planned).toBe(500000);
    expect(bucket(onTime, "Laptop").planned).toBe(704000);
    expect(bucket(late, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 400000 });
    expect(bucket(late, "Savings").planned).toBe(500000);
    expect(bucket(late, "Laptop").planned).toBe(304000);
    expect(late.lateHold).toEqual({ fromSpending: 0, fromGoals: [{ goalId: "g1", name: "Laptop", amount: 400000 }] });
    expect(late.decisions.find((d) => d.to === "hold")?.sentence).toBe(
      "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹4,000 from your Laptop goal. Your Emergency money pays the other ₹2,000.",
    );
    checkInvariant(buildNextSalaryPlan(withProfile({ nextSalaryDate: LATE }, base), OCT_31).plan);
  });
});

describe("Paused goal with a late salary", () => {
  // Cycle 7 Oct to 6 Nov. Savings ₹5,000 a month is paused this cycle; the salary is late until 12 Nov.
  const CYCLE = "2026-10-07";
  type Split = { spending: number; goals: { goalId: string; amount: number }[] };
  function pausedLate(salary: number, opts: { laptop: boolean; keep?: boolean; split?: Split }): PlanInput {
    const base = arjun();
    base.goals = opts.laptop
      ? [
          { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0, priority: 1 },
          { ...base.goals[0], priority: 2 },
        ]
      : [{ id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }];
    base.profile = { ...base.profile, salaryAmount: salary };
    return withProfile(
      {
        nextSalaryDate: LATE,
        ...(opts.keep ? { lateSalaryKeepGoals: true } : {}),
        goalPauses: [{ goalId: "s1", cycleStart: CYCLE, ...(opts.split ? { split: opts.split } : {}) }],
      },
      base,
    );
  }
  /** Savings' money is counted once, never taken by the hold and never named in the hold sentence. */
  function countedOnce(p: ReturnType<typeof plan>) {
    const holdSentences = p.decisions.filter((d) => d.kind === "reserve" && d.to === "hold").map((d) => d.sentence);
    expect(holdSentences.length).toBe(1);
    for (const s of holdSentences) expect(s).not.toContain("Savings");
    expect(p.lateHold?.fromGoals.some((g) => g.goalId === "s1") ?? false).toBe(false);
    expect(p.decisions.filter((d) => d.from === "goal:s1").reduce((t, d) => t + d.amount, 0)).toBe(500000);
  }

  it("j. S1, L2, ₹50,000: Savings' ₹5,000 goes to the bills, Laptop keeps ₹7,040", () => {
    const input = pausedLate(5000000, { laptop: true });
    const p = plan(input, OCT_31);

    expect(bucket(p, "Laptop").planned).toBe(704000);
    expect(bucket(p, "Savings")).toMatchObject({ target: 0, planned: 0 });
    expect(bucket(p, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 500000 });
    expect(bucket(p, "Spending money").planned).toBe(0);
    expect(p.lateHold).toEqual({ fromSpending: 500000, fromGoals: [] });
    expect(p.decisions.filter((d) => d.from === "goal:s1")).toEqual([
      {
        kind: "cut",
        amount: 500000,
        from: "goal:s1",
        to: "hold",
        sentence: "Savings is paused. Its ₹5,000 went to bills due 10 Nov because your salary is late. It starts again on 6 Nov.",
      },
    ]);
    expect(p.decisions.find((d) => d.to === "goal:g1")?.sentence).toBe("Put ₹7,040 towards your Laptop goal.");
    expect(p.decisions.find((d) => d.kind === "reserve" && d.to === "hold")?.sentence).toBe(
      "Kept ₹5,000 of this month's spending money towards the ₹6,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov.",
    );
    countedOnce(p);
    checkInvariant(buildNextSalaryPlan(input, OCT_31).plan);
  });

  const kAndL = (keep: boolean) => {
    const p = plan(pausedLate(4500000, { laptop: false, keep }), OCT_31);
    expect(bucket(p, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 600000 });
    expect(bucket(p, "Spending money").planned).toBe(104000);
    expect(p.lateHold).toEqual({ fromSpending: 600000, fromGoals: [] });
    expect(p.decisions.find((d) => d.kind === "reserve" && d.to === "hold")?.sentence).toBe(
      "Kept ₹6,000 of this month's spending money for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov.",
    );
    expect(p.decisions.filter((d) => d.from === "goal:s1")).toEqual([
      {
        kind: "cut",
        amount: 396000,
        from: "goal:s1",
        to: "hold",
        sentence: "Savings is paused. ₹3,960 of its ₹5,000 went to bills due 10 Nov because your salary is late. It starts again on 6 Nov.",
      },
      { kind: "cut", amount: 104000, from: "goal:s1", to: "spending", sentence: "₹1,040 of it stays in spending money." },
    ]);
    countedOnce(p);
  };
  it("k. Savings only, ₹45,000, Keep goal money: old spending pays first, then ₹3,960 of Savings' money", () => kAndL(true));
  it("l. Savings only, ₹45,000, default: same as k", () => kAndL(false));

  it("m. S1, L2, ₹45,000, split all to Laptop: the hold takes ₹4,000 from Laptop, today's Laptop line", () => {
    const p = plan(pausedLate(4500000, { laptop: true, split: { spending: 0, goals: [{ goalId: "g1", amount: 500000 }] } }), OCT_31);

    expect(bucket(p, "Laptop").planned).toBe(304000);
    expect(bucket(p, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 400000 });
    expect(p.lateHold?.fromGoals).toEqual([{ goalId: "g1", name: "Laptop", amount: 400000 }]);
    expect(bucket(p, "Spending money").planned).toBe(0);
    expect(p.decisions.filter((d) => d.from === "goal:s1")).toEqual([
      {
        kind: "cut",
        amount: 500000,
        from: "goal:s1",
        to: "goal:g1",
        sentence: "Paused your Savings goal this month, so ₹5,000 goes to your Laptop goal. It starts again on 6 Nov.",
      },
    ]);
    expect(p.decisions.find((d) => d.kind === "reserve" && d.to === "goal:g1")?.sentence).toBe(
      "Put ₹3,040 towards your Laptop goal. ₹4,000 less than planned, kept for bills before your late salary on 12 Nov.",
    );
    expect(p.decisions.find((d) => d.kind === "reserve" && d.to === "hold")?.sentence).toBe(
      "Kept ₹4,000 for Money sent home and Phone and internet (due 10 Nov), because your salary comes on 12 Nov: ₹4,000 from your Laptop goal. Your Emergency money pays the other ₹2,000.",
    );
    expect(p.warnings.some((w) => w.includes("Your split for"))).toBe(false);
    countedOnce(p);
  });

  it("n. S1, L2, ₹60,000: old spending money covers the hold, so Savings' ₹5,000 stays in spending money", () => {
    const p = plan(pausedLate(6000000, { laptop: true }), OCT_31);

    expect(bucket(p, "Laptop").planned).toBe(800000);
    expect(bucket(p, "Kept for bills before late salary")).toMatchObject({ target: 600000, planned: 600000 });
    expect(p.lateHold).toEqual({ fromSpending: 600000, fromGoals: [] });
    expect(bucket(p, "Spending money").planned).toBe(804000);
    expect(p.decisions.filter((d) => d.from === "goal:s1")).toEqual([
      {
        kind: "cut",
        amount: 500000,
        from: "goal:s1",
        to: "spending",
        sentence: "Paused your Savings goal this month, so ₹5,000 stays in spending money. It starts again on 6 Nov.",
      },
    ]);
    countedOnce(p);
  });
});
