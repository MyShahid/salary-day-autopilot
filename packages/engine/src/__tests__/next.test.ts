import { describe, expect, it } from "vitest";
import { checkInvariant } from "../invariant";
import { buildNextSalaryPlan, safeBuildNextSalaryPlan } from "../next";
import { buildPlan } from "../plan";
import type { EngineProfile, NextSalaryPlan, PlanInput } from "../types";
import { arjun, bucket } from "./fixtures";

function next(input: PlanInput, today: string): NextSalaryPlan {
  const n = buildNextSalaryPlan(input, today);
  checkInvariant(n.plan);
  return n;
}

function withProfile(extra: Partial<EngineProfile>, base: PlanInput = arjun()): PlanInput {
  return { ...base, profile: { ...base.profile, ...extra } };
}

const planned = (n: NextSalaryPlan) => Object.fromEntries(n.plan.buckets.map((b) => [b.name, b.planned]));

describe("Next salary plan", () => {
  it("Arjun's next cycle: all bills funded and it adds up", () => {
    // Today 10 Nov: this cycle is 6 Nov - 7 Dec, so the next salary is Mon 7 Dec and runs to 7 Jan.
    const n = next(arjun(), "2026-11-10");
    expect(n).toMatchObject({ payDate: "2026-12-07", salaryDate: "2026-12-07", late: false, expectedSalary: 4500000, carryIn: 200000 });
    expect(n.plan.cycle).toEqual({ start: "2026-12-07", end: "2027-01-07", daysLeft: 31 });
    expect(n.plan.money.available).toBe(4700000); // ₹45,000 salary + ₹2,000 buffer carried in

    expect(planned(n)).toEqual({
      Rent: 1500000,
      "Bike EMI": 600000,
      "Money sent home": 500000,
      "Phone and internet": 100000,
      "Credit card": 0,
      // This cycle set aside ₹1,200, so ₹3,600 is left over 3 paydays.
      "Bike insurance": 120000,
      "Groceries and commute": 800000, // full cycle, no proration
      "Emergency money": 200000,
      Laptop: 880000,
      "Spending money": 0,
    });
    expect(n.plan.upcomingBills.every((u) => u.reserved)).toBe(true);
    expect(n.plan.upcomingBills.map((u) => [u.name, u.dueDate])).toEqual([
      ["Money sent home", "2026-12-10"],
      ["Phone and internet", "2026-12-10"],
      ["Rent", "2027-01-01"],
      ["Bike EMI", "2027-01-05"],
    ]);
    expect(n.plan.shortfall).toBe(0);
    expect(n.plan.safeToSpendToday).toBe(0); // no spending floor: the Laptop goal takes the last ₹8,800
    // Saved 12,000 + this cycle's 6,800 = 18,800; 41,200 to go over 4 paydays.
    expect(n.plan.goalStatus[0].text).toBe("needs ₹10,300/month, you can spare ₹8,800");
    expect(n.plan.decisions[0].sentence).toBe("Carried over the ₹2,000 left in this month's Emergency money.");
  });

  it("3 unpaid leave days -> ₹4,500 less, the Laptop goal cut first, rent and EMI untouched", () => {
    const n = next(withProfile({ unpaidLeaveDays: 3 }), "2026-11-10");
    expect(n).toMatchObject({ leaveCut: 450000, expectedSalary: 4050000 });
    expect(n.plan.money.available).toBe(4250000);
    expect(bucket(n.plan, "Spending money").planned).toBe(0);
    expect(bucket(n.plan, "Laptop").planned).toBe(430000);
    expect(bucket(n.plan, "Rent").planned).toBe(1500000);
    expect(bucket(n.plan, "Bike EMI").planned).toBe(600000);

    const cuts = n.plan.decisions.filter((d) => d.kind === "cut").map((d) => d.sentence);
    expect(cuts).toEqual([
      "Your salary will be ₹4,500 less because of 3 unpaid leave days, so I cut ₹4,500 from your Laptop goal first.",
    ]);
    // This month's plan isn't touched by leave on the next salary.
    expect(buildPlan(withProfile({ unpaidLeaveDays: 3 }), "2026-11-10").money.available).toBe(4500000);
  });

  it("1 leave day reads in the singular and rounds to the nearest paisa", () => {
    const n = next(withProfile({ salaryAmount: 4500100, unpaidLeaveDays: 1 }), "2026-11-10");
    expect(n.leaveCut).toBe(150003); // round(4500100 / 30) = round(150003.33)
    expect(n.plan.decisions.find((d) => d.kind === "cut")?.sentence).toContain("because of 1 unpaid leave day,");
    expect(n.plan.decisions.find((d) => d.kind === "cut")?.sentence).toContain("Your salary will be ₹1,500.03 less");
  });

  describe("Salary late: 6 Nov -> 12 Nov with bills due 10 Nov", () => {
    it("fully paid from the goal money held this month, then Emergency money", () => {
      // 31 Oct, no balance date: no spending money (the Laptop goal took it), so ₹4,000 of the Laptop goal is held, plus ₹2,000 Emergency money.
      const n = next(withProfile({ nextSalaryDate: "2026-11-12" }), "2026-10-31");
      expect(n).toMatchObject({ payDate: "2026-11-06", salaryDate: "2026-11-12", late: true, carryIn: 0 });
      expect(n.plan.decisions.filter((d) => d.from === "this_cycle").map((d) => d.sentence)).toEqual([
        "Pay Money sent home (₹5,000, due 10 Nov) from this month's Laptop goal money and Emergency money, because your salary comes on 12 Nov.",
        "Pay Phone and internet (₹1,000, due 10 Nov) from this month's Emergency money, because your salary comes on 12 Nov.",
      ]);
      expect(n.plan.warnings.some((w) => w.includes("short for"))).toBe(false);
      // Both bills are paid from this month's money; nothing waits for the salary.
      expect(bucket(n.plan, "Money sent home")).toMatchObject({ target: 0, planned: 0 });
      expect(bucket(n.plan, "Phone and internet")).toMatchObject({ target: 0, planned: 0 });
      expect(n.plan.cycle.daysLeft).toBe(25); // spending starts when the salary lands on 12 Nov
    });

    it("fully paid when this month has enough left; buffer used comes off the carry-in", () => {
      const input = withProfile({ currentBalance: 4000000, balanceAsOf: "2026-10-31", nextSalaryDate: "2026-11-12" });
      const n = next(input, "2026-10-31");
      expect(n.plan.warnings.some((w) => w.includes("short for"))).toBe(false);
      expect(n.plan.decisions.filter((d) => d.from === "this_cycle").map((d) => d.sentence)).toEqual([
        "Pay Money sent home (₹5,000, due 10 Nov) from this month's spending money, because your salary comes on 12 Nov.",
        "Pay Phone and internet (₹1,000, due 10 Nov) from this month's spending money, because your salary comes on 12 Nov.",
      ]);
      expect(n.carryIn).toBe(200000); // ₹6,440 spending money covers both bills, Emergency money untouched
    });

    it("nothing spare this month -> the whole amount is short", () => {
      const input = withProfile({ currentBalance: 2000000, balanceAsOf: "2026-10-31", nextSalaryDate: "2026-11-12" });
      const n = next(input, "2026-10-31");
      expect(n.plan.warnings[0]).toBe("₹6,000 due on 10 Nov but salary comes 12 Nov. You'll be ₹6,000 short for 2 days.");
    });

    it("a 'late' date on or before the normal pay date changes nothing", () => {
      const n = next(withProfile({ nextSalaryDate: "2026-11-06" }), "2026-10-31");
      expect(n.late).toBe(false);
      expect(n.plan.decisions.some((d) => d.from === "this_cycle")).toBe(false);
    });
  });

  it("this cycle short by ₹3,560 -> next plan starts with that deduction", () => {
    const input = withProfile({ currentBalance: 2000000, balanceAsOf: "2026-10-31" });
    expect(buildPlan(input, "2026-10-31").shortfall).toBe(356000);

    const n = next(input, "2026-10-31");
    expect(n.carryIn).toBe(-356000);
    expect(n.plan.decisions[0]).toMatchObject({ kind: "reserve", amount: 356000, sentence: "₹3,560 of this salary covers last month's shortfall." });
    expect(n.plan.buckets[0]).toMatchObject({ name: "Last month's shortfall", planned: 356000, target: 356000 });
    expect(n.plan.money).toMatchObject({ openingBalance: 0, salary: 4500000, available: 4500000 });
    expect(bucket(n.plan, "Rent").planned).toBe(1500000);
    expect(bucket(n.plan, "Bike EMI").planned).toBe(600000);
    expect(bucket(n.plan, "Groceries and commute").planned).toBe(800000);
    expect(bucket(n.plan, "Spending money").planned).toBe(0);
    expect(n.plan.shortfall).toBe(0);
  });

  it("bill due 31st in a February cycle falls on the 28th (29th in 2028)", () => {
    const gym: PlanInput = {
      ...arjun(),
      bills: [{ id: "gym", name: "Gym", amount: 100000, dueDay: 31, frequency: "monthly", priority: 1, isVariable: false }],
    };
    const n2027 = next(gym, "2027-01-20"); // next cycle: 5 Feb - 5 Mar 2027
    expect(n2027.plan.cycle.start).toBe("2027-02-05");
    expect(n2027.plan.upcomingBills).toEqual([expect.objectContaining({ name: "Gym", dueDate: "2027-02-28" })]);
    const n2028 = next(gym, "2028-01-20"); // next cycle: 7 Feb - 7 Mar 2028
    expect(n2028.plan.upcomingBills).toEqual([expect.objectContaining({ name: "Gym", dueDate: "2028-02-29" })]);
  });

  it("a monthly saving goal still asks for ₹5,000 next month, whatever was saved this month", () => {
    const input = arjun();
    input.goals = [{ id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }];
    const now = buildPlan(input, "2026-11-10");
    expect(bucket(now, "Savings").left).toBe(500000); // carried into next month's savedAmount
    const n = next(input, "2026-11-10");
    expect(bucket(n.plan, "Savings")).toMatchObject({ target: 500000, planned: 500000 });
    expect(n.plan.goalStatus[0]).toMatchObject({ kind: "monthly", neededPerMonth: 500000, onTrack: true });
  });

  it("after a Yes to ₹2,000 less into Laptop this month, next month's Laptop needs more", () => {
    // This cycle (6 Nov): Laptop gets ₹4,800 instead of ₹6,800. Saved ₹12,000 + ₹4,800 = ₹16,800,
    // so ₹43,200 to go over 4 paydays: ₹10,800 a month (₹10,300 without the Yes).
    const input = withProfile({ goalCuts: [{ goalId: "g1", amount: 200000, cycleStart: "2026-11-06" }] });
    expect(bucket(buildPlan(input, "2026-11-10"), "Laptop").planned).toBe(480000);
    const n = next(input, "2026-11-10");
    expect(n.plan.goalStatus[0]).toMatchObject({ remaining: 4320000, monthsLeft: 4, neededPerMonth: 1080000 });
    expect(bucket(n.plan, "Laptop")).toMatchObject({ target: 1080000, planned: 880000 });
    expect(n.plan.goalStatus[0].text).toBe("needs ₹10,800/month, you can spare ₹8,800");
    // The Yes was for this cycle only: the next plan has no "as you chose" sentence.
    expect(n.plan.decisions.some((d) => d.sentence.includes("as you chose"))).toBe(false);
  });

  it("a pause for this cycle does not carry into the next cycle", () => {
    const input = withProfile({ goalPauses: [{ goalId: "s1", cycleStart: "2026-11-06" }] });
    input.goals = [{ id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 }];
    expect(bucket(buildPlan(input, "2026-11-10"), "Savings").planned).toBe(0);
    const n = next(input, "2026-11-10");
    expect(bucket(n.plan, "Savings")).toMatchObject({ target: 500000, planned: 500000 });
    expect(n.plan.goalStatus[0]).toMatchObject({ onTrack: true, text: "on track" });
    expect(n.plan.decisions.some((d) => d.sentence.includes("Paused"))).toBe(false);
  });

  it("bad leave days or salary dates never crash", () => {
    for (const extra of [{ unpaidLeaveDays: -2 }, { unpaidLeaveDays: 40 }, { unpaidLeaveDays: NaN }, { nextSalaryDate: "soon" }]) {
      const n = next(withProfile(extra as Partial<EngineProfile>), "2026-11-10");
      expect(n.plan.warnings.length).toBeGreaterThan(0);
    }
    expect(next(withProfile({ unpaidLeaveDays: 40 }), "2026-11-10").leaveCut).toBe(4500000); // 31 days > 30: whole salary
    expect(safeBuildNextSalaryPlan(arjun(), "garbage").ok).toBe(false);
    expect(safeBuildNextSalaryPlan(null, "2026-11-10").ok).toBe(true);
  });
});
