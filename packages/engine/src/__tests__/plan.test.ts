import { describe, expect, it } from "vitest";
import { buildPlan, EngineInputError, safeBuildPlan } from "../plan";
import { checkInvariant } from "../invariant";
import type { PlanInput } from "../types";
import { arjun, bucket, ev, plan } from "./fixtures";

// All money is whole paise: ₹45,000 is 4500000.
// Arjun is paid on the 7th. 7 Nov 2026 is a Saturday, so this cycle runs Fri 6 Nov -> Mon 7 Dec.
const NOV_10 = "2026-11-10";

describe("Arjun's normal month", () => {
  const p = plan(arjun(), NOV_10);

  it("all bills reserved, numbers add up, the Laptop goal takes what is left", () => {
    expect(p.cycle).toEqual({ start: "2026-11-06", end: "2026-12-07", daysLeft: 27 });
    expect(p.money.available).toBe(4500000);

    const planned = Object.fromEntries(p.buckets.map((b) => [b.name, b.planned]));
    expect(planned).toEqual({
      Rent: 1500000,
      "Bike EMI": 600000,
      "Money sent home": 500000,
      "Phone and internet": 100000,
      "Credit card": 0,
      "Bike insurance": 120000,
      "Groceries and commute": 800000,
      "Emergency money": 200000,
      Laptop: 680000,
      "Spending money": 0,
    });
    expect(p.buckets.reduce((t, b) => t + b.planned, 0)).toBe(4500000);

    // Rent on 1 Dec and EMI on 5 Dec are before the next payday, so this salary covers them.
    expect(bucket(p, "Rent").dueDates).toEqual(["2026-12-01"]);
    expect(bucket(p, "Bike EMI").dueDates).toEqual(["2026-12-05"]);
    expect(p.upcomingBills.map((u) => [u.name, u.dueDate, u.reserved])).toEqual([
      ["Money sent home", "2026-11-10", true],
      ["Phone and internet", "2026-11-10", true],
      ["Rent", "2026-12-01", true],
      ["Bike EMI", "2026-12-05", true],
    ]);

    expect(p.safeToSpendToday).toBe(0); // no spending floor: the Laptop goal (₹9,600 needed) takes the last ₹6,800
    expect(p.shortfall).toBe(0);
    expect(p.status).toBe("tight");
    expect(p.headline).toBe("Tight this month: ₹0 to spend until payday");
    expect(p.nextAction).toBe("Next bill: Money sent home, ₹5,000 on 10 Nov. The money is set aside.");
    expect(p.decisions.find((d) => d.to === "bill:b1")?.sentence).toBe("Set aside ₹15,000 for Rent, due 1 Dec.");
  });
});

describe("Money in paise", () => {
  it("a paise amount shows paise in its decision sentence", () => {
    const input = arjun();
    input.bills = input.bills.map((b) => (b.name === "Phone and internet" ? { ...b, amount: 70682 } : b));
    const p = plan(input, NOV_10);
    expect(bucket(p, "Phone and internet").planned).toBe(70682);
    expect(p.decisions.find((d) => d.to === "bill:b4")?.sentence).toBe("Set aside ₹706.82 for Phone and internet, due 10 Nov.");
  });

  it("Emergency money is ₹2,000 (200000 paise) when none is given", () => {
    const p = plan(arjun(), NOV_10);
    expect(bucket(p, "Emergency money").target).toBe(200000);
    expect(p.decisions.find((d) => d.to === "buffer")?.sentence).toBe("Kept ₹2,000 as your Emergency money.");
  });

  it("a non-integer amount is rounded to the nearest paisa, with the warning in paise", () => {
    const input = arjun();
    input.bills = input.bills.map((b) => (b.name === "Phone and internet" ? { ...b, amount: 70682.4 } : b));
    const p = plan(input, NOV_10);
    expect(bucket(p, "Phone and internet").target).toBe(70682);
    expect(p.warnings).toContain('The amount for "Phone and internet" was rounded to ₹706.82; amounts are whole paise.');
  });
});

describe("Salary ₹8,000 short", () => {
  const p = plan(arjun([ev("salary_received", 3700000, "2026-11-09")]), NOV_10);

  it("spending cut first, rent and EMI untouched, decision sentence mentions ₹8,000", () => {
    expect(p.money.available).toBe(3700000);
    expect(bucket(p, "Spending money").planned).toBe(0);
    expect(bucket(p, "Laptop").planned).toBe(0);
    expect(bucket(p, "Emergency money").planned).toBe(80000);
    expect(bucket(p, "Groceries and commute").planned).toBe(800000);
    expect(bucket(p, "Rent").planned).toBe(1500000);
    expect(bucket(p, "Bike EMI").planned).toBe(600000);

    const cuts = p.decisions.filter((d) => d.kind === "cut");
    expect(cuts.map((d) => [d.from, d.amount])).toEqual([
      ["goal:g1", 680000],
      ["buffer", 120000],
    ]);
    expect(cuts[0].sentence).toBe("Moved ₹6,800 from your Laptop goal to Rent because your salary was ₹8,000 short.");
    expect(cuts.every((d) => d.sentence.includes("₹8,000"))).toBe(true);

    expect(p.shortfall).toBe(0);
    expect(p.status).toBe("tight");
    expect(p.safeToSpendToday).toBe(0);
  });
});

describe("Bill due on the 31st", () => {
  const gym = (today: string) =>
    plan(
      { ...arjun(), bills: [{ id: "gym", name: "Gym", amount: 100000, dueDay: 31, frequency: "monthly", priority: 1, isVariable: false }] },
      today,
    );

  it("bill due 31st in February -> Feb 28", () => {
    expect(gym("2027-02-10").upcomingBills[0]).toMatchObject({ name: "Gym", dueDate: "2027-02-28" });
  });

  it("bill due 31st in February 2028 -> Feb 29", () => {
    expect(gym("2028-02-10").upcomingBills[0]).toMatchObject({ name: "Gym", dueDate: "2028-02-29" });
  });
});

describe("Emergency bigger than spare money", () => {
  // Groceries already bought and the 10th's bills paid, so spare money is Emergency money 2,000 + goal 6,800.
  const p = plan(
    arjun([
      ev("bill_paid", 800000, "2026-11-09", "Groceries and commute"),
      ev("bill_paid", 500000, "2026-11-10", "Money sent home"),
      ev("bill_paid", 100000, "2026-11-10", "Phone and internet"),
      ev("expense", 1200000, "2026-11-12", "Hospital"),
    ]),
    "2026-11-13",
  );

  it("₹12,000 emergency -> exact shortfall shown, rent/EMI not touched, warning present", () => {
    expect(p.shortfall).toBe(320000); // 12,000 - 8,800 rupees
    expect(p.shortfallParts).toEqual({ unfundedNeeds: 0, uncoveredSpending: 320000 });
    expect(p.status).toBe("short");
    expect(p.headline).toBe("Short by ₹3,200");

    expect(bucket(p, "Rent")).toMatchObject({ planned: 1500000, spent: 0, left: 1500000 });
    expect(bucket(p, "Bike EMI")).toMatchObject({ planned: 600000, spent: 0, left: 600000 });
    expect(bucket(p, "Spending money").left).toBe(0);
    expect(bucket(p, "Emergency money").left).toBe(0);
    expect(bucket(p, "Laptop").left).toBe(0);

    const covers = p.decisions.filter((d) => d.kind === "cover_expense").map((d) => [d.from, d.amount]);
    expect(covers).toEqual([["buffer", 200000], ["goal:g1", 680000]]);

    const warning = p.warnings.find((w) => w.includes("₹3,200"));
    expect(warning).toContain("Rent and Bike EMI money was not touched.");
    expect(p.nextAction).toBe("Find ₹3,200 more before 1 Dec so Rent can be paid in full.");
  });
});

describe("Roommate share (unreliable income)", () => {
  it("not received -> not counted", () => {
    const p = plan(arjun(), NOV_10);
    expect(p.money.income).toBe(0);
    expect(p.money.available).toBe(4500000);
    expect(p.expectedNotCounted).toEqual([
      expect.objectContaining({ name: "Roommate share", amount: 300000, expectedDate: "2026-11-15" }),
    ]);
    expect(p.expectedNotCounted[0].text).toContain("not counted");
  });

  it("after income_received -> counted", () => {
    const p = plan(arjun([ev("income_received", 300000, "2026-11-15", "Roommate share")]), "2026-11-16");
    expect(p.money.income).toBe(300000);
    expect(p.money.available).toBe(4800000);
    expect(p.expectedNotCounted).toEqual([]);
    expect(bucket(p, "Laptop").planned).toBe(960000);
  });
});

describe("Credit card", () => {
  it("card spends add up into the card bill bucket", () => {
    const p = plan(
      arjun([
        ev("card_spend", 100000, "2026-10-20"), // already paid off below
        ev("bill_paid", 100000, "2026-10-22", "Credit card"),
        ev("card_spend", 120000, "2026-11-10"),
        ev("card_spend", 80000, "2026-11-11"),
        ev("card_spend", 250000, "2026-11-12"),
      ]),
      "2026-11-13",
    );
    expect(bucket(p, "Credit card")).toMatchObject({ target: 450000, planned: 450000 });
    expect(p.upcomingBills).toContainEqual(expect.objectContaining({ name: "Credit card", amount: 450000, dueDate: "2026-11-22", reserved: true }));
    // Card money comes ahead of goals and spending.
    expect(bucket(p, "Laptop").planned).toBe(230000);
    expect(bucket(p, "Spending money").planned).toBe(0);
  });

  it("paying the card this cycle counts as spent; newer spends are still owed", () => {
    const p = plan(
      arjun([
        ev("card_spend", 450000, "2026-11-12"),
        ev("bill_paid", 450000, "2026-11-22", "Credit card"),
        ev("card_spend", 60000, "2026-11-23"),
      ]),
      "2026-11-24",
    );
    expect(bucket(p, "Credit card")).toMatchObject({ target: 510000, spent: 450000, left: 60000 });
    expect(p.upcomingBills.find((u) => u.name === "Credit card")).toBeUndefined(); // next statement
  });
});

describe("Yearly bike insurance", () => {
  it("insurance set-aside in an off month is amount / months left", () => {
    // From the 6 Nov cycle, paydays before 15 Feb: 6 Nov, 7 Dec, 7 Jan, 5 Feb = 4.
    const nov = plan(arjun(), NOV_10);
    expect(bucket(nov, "Bike insurance").planned).toBe(120000);
    expect(nov.decisions.find((d) => d.to === "bill:b7")?.sentence).toBe(
      "Set aside ₹1,200 towards Bike insurance (₹4,800 due 15 Feb 2027, split over 4 paydays).",
    );

    // From the 7 Dec cycle: 7 Dec, 7 Jan, 5 Feb = 3.
    expect(bucket(plan(arjun(), "2026-12-10"), "Bike insurance").planned).toBe(160000);
  });

  it("rounds up to the paisa so the full amount is ready on time", () => {
    const input = arjun();
    input.bills = input.bills.map((b) => (b.name === "Bike insurance" ? { ...b, amount: 500000 } : b));
    const p = plan(input, "2026-12-10");
    expect(bucket(p, "Bike insurance").planned).toBe(166667); // ceil(500000 / 3)
    expect(p.decisions.find((d) => d.to === "bill:b7")?.sentence).toBe(
      "Set aside ₹1,666.67 towards Bike insurance (₹5,000 due 15 Feb 2027, split over 3 paydays).",
    );
  });

  it("in the month it's due, the whole amount is reserved", () => {
    const p = plan(arjun(), "2027-02-10");
    expect(bucket(p, "Bike insurance").planned).toBe(480000);
    expect(p.upcomingBills).toContainEqual(expect.objectContaining({ name: "Bike insurance", amount: 480000, dueDate: "2027-02-15" }));
  });

  it.each(["bill", "rent"] as const)("How often Yearly wins over a saved kind %s", (kind) => {
    const input = arjun();
    input.bills = input.bills.map((b) => (b.name === "Bike insurance" ? { ...b, kind } : b));
    const p = plan(input, NOV_10);
    expect(bucket(p, "Bike insurance")).toMatchObject({ kind: "yearly", planned: 120000 });
    expect(p.decisions.find((d) => d.to === "bill:b7")?.sentence).toBe(
      "Set aside ₹1,200 towards Bike insurance (₹4,800 due 15 Feb 2027, split over 4 paydays).",
    );
  });
});

describe("Laptop goal", () => {
  it("laptop goal not on track gives the right ₹ per month", () => {
    // ₹48,000 to go; paydays before 1 Apr 2027: 6 Nov, 7 Dec, 7 Jan, 5 Feb, 5 Mar = 5.
    const [laptop] = plan(arjun(), NOV_10).goalStatus;
    expect(laptop).toMatchObject({ name: "Laptop", remaining: 4800000, monthsLeft: 5, neededPerMonth: 960000, canSpare: 680000, onTrack: false });
    expect(laptop.text).toBe("needs ₹9,600/month, you can spare ₹6,800");
  });

  it("a goal that fits is on track", () => {
    const input = arjun();
    input.goals = input.goals.map((g) => ({ ...g, savedAmount: 5500000 }));
    const p = plan(input, NOV_10);
    expect(p.goalStatus[0]).toMatchObject({ neededPerMonth: 100000, canSpare: 100000, onTrack: true, text: "on track" });
    expect(bucket(p, "Spending money").planned).toBe(580000);
  });
});

describe("Monthly saving goal", () => {
  // Arjun with the Laptop goal swapped for "save ₹5,000 a month": no target, no deadline.
  const savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 };
  const withGoals = (goals: PlanInput["goals"], salaryAmount?: number): PlanInput => {
    const input = arjun();
    input.goals = goals;
    if (salaryAmount !== undefined) input.profile = { ...input.profile, salaryAmount };
    return input;
  };

  it("a. needs no target or deadline: no warning, sets aside ₹5,000 when money allows", () => {
    const p = plan(withGoals([savings]), NOV_10);
    expect(p.warnings).toEqual(plan(arjun(), NOV_10).warnings);
    expect(p.buckets.find((b) => b.id === "goal:s1")).toMatchObject({ kind: "goal", target: 500000, planned: 500000 });
    // ₹45,000 - ₹36,200 bills - ₹2,000 Emergency money - ₹5,000 Savings = ₹1,800 spending money.
    expect(bucket(p, "Spending money").planned).toBe(180000);
  });

  it("b. money already saved does not lower the ₹5,000", () => {
    const p = plan(withGoals([{ ...savings, savedAmount: 900000 }]), NOV_10);
    expect(bucket(p, "Savings")).toMatchObject({ target: 500000, planned: 500000 });
  });

  it("c. goalStatus: kind monthly, on track when planned in full, needs/spare text when cut", () => {
    const full = plan(withGoals([savings]), NOV_10);
    expect(full.goalStatus).toEqual([
      { goalId: "s1", kind: "monthly", name: "Savings", remaining: 500000, monthsLeft: 1, neededPerMonth: 500000, canSpare: 500000, onTrack: true, text: "on track" },
    ]);
    // ₹40,000 salary: after ₹36,200 bills and ₹2,000 Emergency money only ₹1,800 is left for Savings.
    const cut = plan(withGoals([savings], 4000000), NOV_10);
    expect(cut.goalStatus[0]).toMatchObject({ kind: "monthly", neededPerMonth: 500000, canSpare: 180000, onTrack: false });
    expect(cut.goalStatus[0].text).toBe("needs ₹5,000/month, you can spare ₹1,800");
    // A target goal says so too.
    expect(plan(arjun(), NOV_10).goalStatus[0].kind).toBe("target");
  });

  it("d. a dated goal comes first; the monthly goal is cut first when salary is short", () => {
    const laptop = arjun().goals[0];
    // Monthly goal listed first on purpose: the dated goal still comes before it.
    const input = withGoals([savings, laptop], 5000000);
    const p = plan(input, NOV_10);
    expect(p.buckets.filter((b) => b.kind === "goal").map((b) => b.name)).toEqual(["Laptop", "Savings"]);
    // ₹50,000 - ₹38,200 = ₹11,800: Laptop ₹9,600, Savings ₹2,200.
    expect(bucket(p, "Laptop").planned).toBe(960000);
    expect(bucket(p, "Savings").planned).toBe(220000);

    // Salary comes in ₹2,000 short: Savings gives it, Laptop is untouched.
    const short = plan({ ...input, events: [ev("salary_received", 4800000, "2026-11-06")] }, NOV_10);
    expect(bucket(short, "Laptop").planned).toBe(960000);
    expect(bucket(short, "Savings").planned).toBe(20000);
  });

  it("e. a monthly amount that is not more than ₹0 skips the goal with a warning", () => {
    const why: [number, string][] = [
      [-1, `The monthly amount for "Savings" can't be negative (got -₹0.01).`],
      [NaN, `The monthly amount for "Savings" is not a valid amount.`],
      [0, `The monthly amount for "Savings" must be more than ₹0.`],
    ];
    for (const [monthlyAmount, warning] of why) {
      const p = plan(withGoals([{ ...savings, monthlyAmount }]), NOV_10);
      expect(p.buckets.some((b) => b.kind === "goal")).toBe(false);
      expect(p.goalStatus).toEqual([]);
      expect(p.warnings).toContain(warning);
      expect(p.warnings).toContain('"Savings" was skipped.');
    }
  });

  it("decision sentence says it is a monthly amount", () => {
    const p = plan(withGoals([savings]), NOV_10);
    expect(p.decisions.find((d) => d.to === "goal:s1")?.sentence).toBe("Put ₹5,000 towards your Savings goal (₹5,000 a month).");
    // Target goal sentence unchanged.
    expect(plan(arjun(), NOV_10).decisions.find((d) => d.to === "goal:g1")?.sentence).toBe("Put ₹6,800 towards your Laptop goal.");
  });
});

describe("Bonus income", () => {
  it("bonus income_received increases what's available and goes to buffer/goal before spending", () => {
    const normal = plan(arjun(), "2026-11-13");
    const bonus = plan(arjun([ev("income_received", 500000, "2026-11-12", "Diwali bonus")]), "2026-11-13");
    expect(bonus.money.available).toBe(normal.money.available + 500000);
    // The Laptop goal fills to its ₹9,600 first (₹2,800 more), then the other ₹2,200 is spending money.
    expect(bucket(bonus, "Laptop").planned).toBe(bucket(normal, "Laptop").planned + 280000);
    expect(bucket(bonus, "Spending money").planned).toBe(bucket(normal, "Spending money").planned + 220000);
  });

  it("when salary is short, a bonus refills the buffer and goal, not spending", () => {
    const short = plan(arjun([ev("salary_received", 3700000, "2026-11-09")]), "2026-11-13");
    const withBonus = plan(
      arjun([ev("salary_received", 3700000, "2026-11-09"), ev("income_received", 500000, "2026-11-12", "Diwali bonus")]),
      "2026-11-13",
    );
    expect([bucket(short, "Emergency money").planned, bucket(short, "Laptop").planned]).toEqual([80000, 0]);
    expect([bucket(withBonus, "Emergency money").planned, bucket(withBonus, "Laptop").planned]).toEqual([200000, 380000]);
    expect(bucket(withBonus, "Spending money").planned).toBe(0);
  });
});

describe("Bills bigger than salary", () => {
  it("cuts from the bottom and never touches rent or EMI first", () => {
    const input = arjun();
    input.profile = { ...input.profile, salaryAmount: 3000000 };
    const p = plan(input, NOV_10);
    expect(bucket(p, "Rent").planned).toBe(1500000);
    expect(bucket(p, "Bike EMI").planned).toBe(600000);
    expect(bucket(p, "Groceries and commute").planned).toBe(180000);
    expect(p.shortfall).toBe(620000);
    expect(p.headline).toBe("Short by ₹6,200");
    expect(p.nextAction).toBe("Find ₹6,200 more before payday on 7 Dec to cover Groceries and commute.");
  });
});

describe("Invalid inputs", () => {
  const base = (): PlanInput => ({ ...arjun(), events: [] });

  it("invalid inputs don't throw unhandled errors", () => {
    const bad = plan(
      { profile: { salaryAmount: NaN, payDay: 0, currentBalance: -50000 }, bills: [], incomes: [], goals: [], events: [] },
      NOV_10,
    );
    expect(bad.money.available).toBe(0);
    expect(bad.warnings.join(" ")).toMatch(/salary is not a valid amount/);
    expect(bad.warnings.join(" ")).toMatch(/pay day must be a day between 1 and 31\. Using 1/);
    expect(bad.warnings).toContain("Your current balance can't be negative (got -₹500).");
    expect(bad.warnings).toContain("You haven't added any bills yet.");
    expect(bad.safeToSpendToday).toBe(0);

    const day32 = plan({ ...base(), profile: { salaryAmount: 4500000, payDay: 32, currentBalance: 0 } }, NOV_10);
    expect(day32.warnings.join(" ")).toMatch(/Using 31/);
    expect(day32.cycle).toMatchObject({ start: "2026-10-30", end: "2026-11-30" }); // 31 Oct is a Saturday -> Fri 30 Oct

    const messy = plan(
      {
        ...base(),
        bills: [
          { id: "a", name: "Rent", amount: -10000, dueDay: 1, frequency: "monthly", priority: 1, isVariable: false },
          { id: "b", name: "Phone", amount: 100000, dueDay: 32, frequency: "monthly", priority: 2, isVariable: false },
          { id: "c", name: "Gym", amount: NaN, dueDay: 0, frequency: "monthly", priority: 3, isVariable: false },
          { id: "d", name: "Insurance", amount: 100000, dueDay: 15, frequency: "yearly", dueMonth: null, priority: 4, isVariable: false },
          { id: "e", name: "Weird", amount: 9999.6, dueDay: 0, frequency: "weekly", priority: 5, isVariable: false },
          null,
        ] as unknown as PlanInput["bills"],
        events: [
          { type: "bonus", amount: 10000, date: NOV_10 },
          { type: "expense", amount: "abc", date: NOV_10 },
          { type: "expense", amount: 50000, date: "not a date" },
          { type: "expense", amount: 50000, date: NOV_10 },
        ] as unknown as PlanInput["events"],
      },
      NOV_10,
    );
    expect(messy.buckets.filter((b) => b.dueDates.length || b.kind === "card").map((b) => b.name)).toEqual(["Phone", "Weird"]);
    expect(messy.buckets.find((b) => b.name === "Phone")?.dueDates).toEqual(["2026-11-30"]);
    expect(messy.buckets.find((b) => b.name === "Weird")?.target).toBe(10000); // 9999.6 paise rounds to ₹100
    expect(messy.outflows.total).toBe(50000); // only the one valid expense
    expect(messy.warnings.length).toBeGreaterThanOrEqual(8);

    const zeroSalary = plan({ ...base(), profile: { salaryAmount: 0, payDay: 7, currentBalance: 1000000 } }, NOV_10);
    expect(zeroSalary.money.available).toBe(1000000);
    expect(zeroSalary.warnings.join(" ")).toMatch(/salary is ₹0/);
    expect(zeroSalary.status).toBe("short");

    // Wrong shapes entirely: still a plan, never a crash.
    expect(() => checkInvariant(buildPlan(null as unknown as PlanInput, NOV_10))).not.toThrow();
    expect(() => checkInvariant(buildPlan({ bills: "nope" } as unknown as PlanInput, NOV_10))).not.toThrow();
  });

  it("an unusable 'today' gives a clear error, and safeBuildPlan never throws", () => {
    expect(() => buildPlan(arjun(), "2026-13-45")).toThrow(EngineInputError);
    expect(safeBuildPlan(arjun(), "garbage")).toEqual({
      ok: false,
      error: "Today's date is not a valid date, so no plan could be made.",
    });
    expect(safeBuildPlan(arjun(), new Date(NaN)).ok).toBe(false);
    expect(safeBuildPlan(arjun(), NOV_10).ok).toBe(true);
  });
});

describe("checkInvariant", () => {
  it("passes for every scenario above (each test builds through plan(), which asserts it)", () => {
    expect(() => checkInvariant(buildPlan(arjun(), NOV_10))).not.toThrow();
  });

  it("throws when the numbers don't add up", () => {
    const p = buildPlan(arjun(), NOV_10);
    const broken = { ...p, buckets: p.buckets.map((b) => (b.name === "Rent" ? { ...b, planned: 1400000, left: 1400000 } : b)) };
    expect(() => checkInvariant(broken)).toThrow(/Buckets add up to 4400000 but money available is 4500000/);
  });

  it("every decision is a plain rupee sentence with no percentages", () => {
    const p = plan(arjun([ev("salary_received", 3700000, "2026-11-09"), ev("expense", 200000, "2026-11-11")]), "2026-11-12");
    expect(p.decisions.length).toBeGreaterThan(0);
    for (const d of p.decisions) {
      expect(d.sentence).toMatch(/₹/);
      expect(d.sentence).not.toMatch(/%/);
    }
  });
});

describe("Tight month goal suggestion", () => {
  // Arjun on 10 Nov: cycle 6 Nov to 7 Dec (31 days), 27 days left. Bills this cycle ₹36,200,
  // bills a month for the normal day ₹35,400 (Bike insurance counts as ₹400), Emergency money ₹2,000.
  const savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 };
  const laptop = () => arjun().goals[0]; // ₹48,000 left by 1 Apr 2027: ₹9,600 a month over 5 paydays
  const withGoals = (goals: PlanInput["goals"], salaryAmount: number, events: PlanInput["events"] = []): PlanInput => {
    const input = arjun(events);
    input.goals = goals;
    input.profile = { ...input.profile, salaryAmount };
    return input;
  };

  it("a. Tight with one monthly goal: suggests less into Savings, changes nothing else", () => {
    // ₹43,500 salary: Savings ₹5,000 in full, ₹300 spending money, ₹11.11 a day.
    // Normal day floor((₹43,500 - ₹35,400 - ₹5,000 - ₹2,000) / 31) = ₹35.48, so the line is ₹17.74.
    // Need ₹17.74 x 27 - ₹300 = ₹178.98, rounded up to ₹179.
    const p = plan(withGoals([savings], 4350000), NOV_10);
    expect(p.status).toBe("tight");
    expect(p.safeToSpendToday).toBe(1111);
    expect(p.goalSuggestion).toEqual({
      amount: 17900,
      cuts: [{ goalId: "s1", name: "Savings", kind: "monthly", amount: 17900 }],
      safeToSpendAfter: 1774, // floor((₹300 + ₹179) / 27), at or above the ₹17.74 line
      text: "Tight this month. Put ₹179 less into Savings this month?",
    });
    // Suggest only: goal money and spending money stay as planned.
    expect(bucket(p, "Savings")).toMatchObject({ planned: 500000, left: 500000 });
    expect(bucket(p, "Spending money")).toMatchObject({ planned: 30000, left: 30000 });
    expect(p.headline).toBe("Tight this month: ₹300 to spend until payday");
    expect(p.goalStatus[0]).toMatchObject({ canSpare: 500000, onTrack: true });
    expect(p.decisions.find((d) => d.to === "goal:s1")?.sentence).toBe("Put ₹5,000 towards your Savings goal (₹5,000 a month).");
  });

  it("b. Savings is not enough: all of Savings first, then the dated goal", () => {
    // ₹70,000 salary: Laptop ₹9,600, Savings ₹5,000, ₹17,200 spending money, all spent on 9 Nov.
    // Normal day floor((₹70,000 - ₹35,400 - ₹14,600 - ₹2,000) / 31) = ₹580.64, line ₹290.32.
    // Need ₹290.32 x 27 - ₹0 = ₹7,838.64, rounded up to ₹7,839: ₹5,000 from Savings, ₹2,839 from Laptop.
    const p = plan(withGoals([savings, laptop()], 7000000, [ev("expense", 1720000, "2026-11-09")]), NOV_10);
    expect(p.status).toBe("tight");
    expect(p.safeToSpendToday).toBe(0);
    expect(p.goalSuggestion).toEqual({
      amount: 783900,
      cuts: [
        { goalId: "s1", name: "Savings", kind: "monthly", amount: 500000 },
        { goalId: "g1", name: "Laptop", kind: "target", amount: 283900 },
      ],
      safeToSpendAfter: 29033,
      text: "Tight this month. Put ₹5,000 less into Savings this month? Put ₹2,839 less into Laptop? The ₹2,839 is spread over the months left.",
    });
    expect(bucket(p, "Laptop")).toMatchObject({ planned: 960000, left: 960000 });
    expect(bucket(p, "Savings")).toMatchObject({ planned: 500000, left: 500000 });
  });

  it("c. no suggestion when the plan is okay or short", () => {
    // ₹50,000 salary: ₹6,800 spending money, ₹251.85 a day against a ₹245.16 normal day.
    const okay = plan(withGoals([savings], 5000000), NOV_10);
    expect(okay.status).toBe("okay");
    expect(okay.goalSuggestion).toBeUndefined();
    const short = plan(withGoals([savings], 3000000), NOV_10);
    expect(short.status).toBe("short");
    expect(short.goalSuggestion).toBeUndefined();
  });

  it("d. no suggestion when Tight but a normal day is ₹0 (Arjun's plain month)", () => {
    const p = plan(arjun(), NOV_10);
    expect(p.status).toBe("tight");
    expect(p.goalSuggestion).toBeUndefined();
  });

  it("e. a dated goal due by the next payday is still offered, with a short-on-date warning", () => {
    // iPhone ₹8,000 by 7 Dec: 1 payday left. ₹60,000 salary, ₹13,800 spending money, all spent on 9 Nov.
    // Normal day floor((₹60,000 - ₹35,400 - ₹8,000 - ₹2,000) / 31) = ₹470.96, line ₹235.48.
    // Need ₹235.48 x 27 = ₹6,357.96, rounded up to ₹6,358.
    const iphone = { id: "p1", name: "iPhone", targetAmount: 800000, savedAmount: 0, deadline: "2026-12-07" };
    const p = plan(withGoals([iphone], 6000000, [ev("expense", 1380000, "2026-11-09")]), NOV_10);
    expect(p.goalStatus[0]).toMatchObject({ kind: "target", monthsLeft: 1 });
    expect(p.status).toBe("tight");
    expect(p.goalSuggestion).toEqual({
      amount: 635800,
      cuts: [{ goalId: "p1", name: "iPhone", kind: "target", amount: 635800 }],
      safeToSpendAfter: 23548,
      text: "Tight this month. Put ₹6,358 less into iPhone? You'll be ₹6,358 short on 7 Dec.",
    });
  });

  it("f. the amount is rounded up to a whole rupee, never down", () => {
    const p = plan(withGoals([savings], 4350000), NOV_10);
    const line = 1774; // ceil(₹35.48 / 2)
    const raw = line * p.cycle.daysLeft - bucket(p, "Spending money").left; // 17898 paise, ₹178.98
    expect(raw).toBe(17898);
    expect(p.goalSuggestion?.amount).toBe(17900);
    expect(p.goalSuggestion!.amount % 100).toBe(0);
  });

  it("g. user order Savings 1, Laptop 2: the bottom goal (Laptop) gives first, Savings is protected", () => {
    // Test b setup. Need ₹7,839; Laptop has ₹9,600, so all of it comes from Laptop.
    const p = plan(
      withGoals([{ ...savings, priority: 1 }, { ...laptop(), priority: 2 }], 7000000, [ev("expense", 1720000, "2026-11-09")]),
      NOV_10,
    );
    expect(p.status).toBe("tight");
    expect(p.goalSuggestion).toEqual({
      amount: 783900,
      cuts: [{ goalId: "g1", name: "Laptop", kind: "target", amount: 783900 }],
      safeToSpendAfter: 29033,
      text: "Tight this month. Put ₹7,839 less into Laptop? The ₹7,839 is spread over the months left.",
    });
    expect(bucket(p, "Laptop")).toMatchObject({ planned: 960000, left: 960000 });
    expect(bucket(p, "Savings")).toMatchObject({ planned: 500000, left: 500000 });
  });

  it("h. user order Laptop 1, Savings 2: same as today (Savings ₹5,000, then Laptop ₹2,839)", () => {
    const events = [ev("expense", 1720000, "2026-11-09")];
    const p = plan(withGoals([{ ...savings, priority: 2 }, { ...laptop(), priority: 1 }], 7000000, events), NOV_10);
    const today = plan(withGoals([savings, laptop()], 7000000, events), NOV_10);
    expect(p.goalSuggestion).toEqual(today.goalSuggestion);
    expect(p.goalSuggestion!.cuts.map((c) => [c.name, c.amount])).toEqual([["Savings", 500000], ["Laptop", 283900]]);
  });
});

describe("Applying the goal suggestion", () => {
  // Same setups as "Tight month goal suggestion". Arjun's cycle on 10 Nov starts 6 Nov, 27 days left.
  const savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 };
  const laptop = () => arjun().goals[0];
  const withGoals = (goals: PlanInput["goals"], salaryAmount: number, events: PlanInput["events"] = []): PlanInput => {
    const input = arjun(events);
    input.goals = goals;
    input.profile = { ...input.profile, salaryAmount };
    return input;
  };
  const withCuts = (input: PlanInput, goalCuts: unknown): PlanInput =>
    ({ ...input, profile: { ...input.profile, goalCuts } }) as PlanInput;
  const NOV_CYCLE = "2026-11-06";
  const tightB = () => withGoals([savings, laptop()], 7000000, [ev("expense", 1720000, "2026-11-09")]);

  it("a. Yes to ₹179 less into Savings: spending money goes up, plan is okay, no suggestion left", () => {
    const p = plan(withCuts(withGoals([savings], 4350000), [{ goalId: "s1", amount: 17900, cycleStart: NOV_CYCLE }]), NOV_10);
    expect(bucket(p, "Savings")).toMatchObject({ planned: 482100, left: 482100 });
    expect(bucket(p, "Spending money")).toMatchObject({ planned: 47900, left: 47900 });
    expect(p.safeToSpendToday).toBe(1774); // floor(₹479 / 27), at the ₹17.74 line
    expect(p.status).toBe("okay");
    expect(p.goalSuggestion).toBeUndefined();
    expect(p.decisions.find((d) => d.to === "goal:s1")?.sentence).toBe(
      "Put ₹4,821 towards your Savings goal (₹5,000 a month). ₹179 less than planned this month, as you chose.",
    );
  });

  it("b. Yes to the full ₹7,839: Savings to ₹0 with a cut decision, Laptop ₹2,839 less, not Tight", () => {
    const p = plan(
      withCuts(tightB(), [
        { goalId: "s1", amount: 500000, cycleStart: NOV_CYCLE },
        { goalId: "g1", amount: 283900, cycleStart: NOV_CYCLE },
      ]),
      NOV_10,
    );
    expect(bucket(p, "Savings")).toMatchObject({ planned: 0, left: 0 });
    expect(bucket(p, "Laptop")).toMatchObject({ planned: 676100, left: 676100 });
    // ₹17,200 + ₹7,839 spending money, ₹17,200 spent on 9 Nov, ₹7,839 left.
    expect(bucket(p, "Spending money")).toMatchObject({ planned: 2503900, spent: 1720000, left: 783900 });
    expect(p.safeToSpendToday).toBe(29033);
    expect(p.status).not.toBe("tight");
    expect(p.goalSuggestion).toBeUndefined();
    expect(p.decisions.find((d) => d.from === "goal:s1" && d.to === "spending")).toEqual({
      kind: "cut",
      amount: 500000,
      from: "goal:s1",
      to: "spending",
      sentence: "Put ₹0 towards your Savings goal (₹5,000 a month). ₹5,000 less than planned this month, as you chose.",
    });
    expect(p.decisions.find((d) => d.to === "goal:g1")?.sentence).toBe(
      "Put ₹6,761 towards your Laptop goal. ₹2,839 less than planned this month, as you chose. It is spread over the months left.",
    );
  });

  it("c. partial Yes (Savings ₹5,000 only): still Tight, the suggestion offers only the Laptop part", () => {
    const p = plan(withCuts(tightB(), [{ goalId: "s1", amount: 500000, cycleStart: NOV_CYCLE }]), NOV_10);
    expect(bucket(p, "Spending money")).toMatchObject({ planned: 2220000, left: 500000 });
    expect(p.status).toBe("tight");
    expect(p.goalSuggestion).toEqual({
      amount: 283900,
      cuts: [{ goalId: "g1", name: "Laptop", kind: "target", amount: 283900 }],
      safeToSpendAfter: 29033,
      text: "Tight this month. Put ₹2,839 less into Laptop? The ₹2,839 is spread over the months left.",
    });
  });

  it("d. a Yes from a past cycle changes nothing", () => {
    const base = withGoals([savings], 4350000);
    const p = plan(withCuts(base, [{ goalId: "s1", amount: 17900, cycleStart: "2026-10-06" }]), NOV_10);
    expect(p).toEqual(plan(base, NOV_10));
  });

  it("e. a cut above what the goal has is capped, with a warning", () => {
    const p = plan(withCuts(withGoals([savings], 4350000), [{ goalId: "s1", amount: 600000, cycleStart: NOV_CYCLE }]), NOV_10);
    expect(bucket(p, "Savings")).toMatchObject({ planned: 0 });
    expect(bucket(p, "Spending money")).toMatchObject({ planned: 530000 });
    expect(p.warnings).toContain("You chose to put ₹6,000 less into Savings, but only ₹5,000 was set aside for it, so ₹5,000 was moved.");
    expect(p.decisions.find((d) => d.from === "goal:s1")).toMatchObject({ kind: "cut", amount: 500000, to: "spending" });
  });

  it("f. unknown goal, ₹0, part-paisa or a bad date: skipped with a warning", () => {
    const base = withGoals([savings], 4350000);
    const clean = plan(base, NOV_10);
    const bad = [
      { goalId: "nope", amount: 17900, cycleStart: NOV_CYCLE },
      { goalId: "s1", amount: 0, cycleStart: NOV_CYCLE },
      { goalId: "s1", amount: 100.5, cycleStart: NOV_CYCLE },
      { goalId: "s1", amount: 17900, cycleStart: "soon" },
    ];
    for (const cut of bad) {
      const p = plan(withCuts(base, [cut]), NOV_10);
      expect(p.buckets).toEqual(clean.buckets);
      expect(p.warnings.length).toBe(clean.warnings.length + 1);
    }
  });

  it("g. two entries for the same goal are added together", () => {
    const p = plan(
      withCuts(withGoals([savings], 4350000), [
        { goalId: "s1", amount: 10000, cycleStart: NOV_CYCLE },
        { goalId: "s1", amount: 7900, cycleStart: NOV_CYCLE },
      ]),
      NOV_10,
    );
    expect(bucket(p, "Savings").planned).toBe(482100);
  });
});

describe("Goal too big", () => {
  // Arjun on 10 Nov: bills set aside this cycle ₹36,200 (Bike insurance catches up at ₹1,200), Emergency money ₹2,000.
  // Left = salary - ₹36,200 - ₹2,000 (no balance, no counted income), the same as the goal buckets get. Laptop needs ₹9,600 a month.
  const savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 };
  const laptop = () => arjun().goals[0];
  const withGoals = (goals: PlanInput["goals"], salaryAmount: number): PlanInput => {
    const input = arjun();
    input.goals = goals;
    input.profile = { ...input.profile, salaryAmount };
    return input;
  };

  it("a. Arjun's plain month: Laptop needs ₹9,600, only ₹6,800 left", () => {
    const p = plan(arjun(), NOV_10);
    expect(p.goalTooBig).toEqual({
      needed: 960000,
      left: 680000,
      goals: [{ goalId: "g1", name: "Laptop", kind: "target", perMonth: 960000, text: "Laptop ₹9,600: lower it or move its date." }],
      text: "Your Laptop goal needs ₹9,600 a month, but only ₹6,800 is left after bills and Emergency money. Lower the goal or move its date.",
    });
    expect(p.goalSuggestion).toBeUndefined();
  });

  it("b. two goals: one message for both, one line per goal, in plan order (dated goals first)", () => {
    const p = plan(withGoals([savings, laptop()], 4500000), NOV_10);
    expect(p.goalTooBig).toEqual({
      needed: 1460000,
      left: 680000,
      goals: [
        { goalId: "g1", name: "Laptop", kind: "target", perMonth: 960000, text: "Laptop ₹9,600: lower it or move its date." },
        { goalId: "s1", name: "Savings", kind: "monthly", perMonth: 500000, text: "Savings ₹5,000: lower it or pause it this month." },
      ],
      text: "Your goals need ₹14,600 a month, but only ₹6,800 is left after bills and Emergency money. Laptop ₹9,600: lower it or move its date. Savings ₹5,000: lower it or pause it this month.",
    });
    expect(p.goalSuggestion).toBeUndefined();
  });

  it("c. goals that fit: no message", () => {
    const p = plan(withGoals([savings, laptop()], 7000000), NOV_10);
    expect(p.goalTooBig).toBeUndefined();
  });

  it("d. bills alone above the salary: says ₹0 is left, no minus sign", () => {
    const p = plan(withGoals([laptop()], 3000000), NOV_10);
    expect(p.goalTooBig).toMatchObject({ needed: 960000, left: 0 });
    expect(p.goalTooBig!.text).toBe(
      "Your Laptop goal needs ₹9,600 a month, but only ₹0 is left after bills and Emergency money. Lower the goal or move its date.",
    );
    expect(p.goalTooBig!.text).not.toMatch(/-/);
  });

  it("e. no goals: no message", () => {
    const p = plan(withGoals([], 3000000), NOV_10);
    expect(p.goalTooBig).toBeUndefined();
  });

  it("f. equal is not too big", () => {
    // Left ₹9,600 exactly: salary ₹47,800.
    const p = plan(withGoals([laptop()], 4780000), NOV_10);
    expect(p.goalTooBig).toBeUndefined();
  });

  it("g. user order Savings 1, Laptop 2: listed Savings then Laptop", () => {
    const p = plan(withGoals([{ ...savings, priority: 1 }, { ...laptop(), priority: 2 }], 4500000), NOV_10);
    expect(p.goalTooBig).toEqual({
      needed: 1460000,
      left: 680000,
      goals: [
        { goalId: "s1", name: "Savings", kind: "monthly", perMonth: 500000, text: "Savings ₹5,000: lower it or pause it this month." },
        { goalId: "g1", name: "Laptop", kind: "target", perMonth: 960000, text: "Laptop ₹9,600: lower it or move its date." },
      ],
      text: "Your goals need ₹14,600 a month, but only ₹6,800 is left after bills and Emergency money. Savings ₹5,000: lower it or pause it this month. Laptop ₹9,600: lower it or move its date.",
    });
    expect(p.goalStatus.map((g) => g.name)).toEqual(["Savings", "Laptop"]);
    expect(p.buckets.filter((b) => b.kind === "goal").map((b) => b.name)).toEqual(["Savings", "Laptop"]);
  });

  it("h. only one goal has an order: it goes first, the others follow in today's order", () => {
    // Today's order: Laptop (dated), then Savings and Trip (monthly, input order).
    const trip = { id: "t1", name: "Trip", monthlyAmount: 100000, savedAmount: 0 };
    const p = plan(withGoals([savings, laptop(), { ...trip, priority: 2 }], 4500000), NOV_10);
    expect(p.goalTooBig!.goals.map((g) => g.name)).toEqual(["Trip", "Laptop", "Savings"]);
    expect(p.warnings.some((w) => w.includes("order"))).toBe(false);
  });

  it("i. the same order number keeps today's order between them", () => {
    const p = plan(withGoals([{ ...savings, priority: 1 }, { ...laptop(), priority: 1 }], 4500000), NOV_10);
    expect(p.goalTooBig!.goals.map((g) => g.name)).toEqual(["Laptop", "Savings"]);
  });

  it("j. a bad order number (0, -1, 1.5, \"x\") is ignored with a warning, today's order", () => {
    const today = plan(withGoals([savings, laptop()], 4500000), NOV_10);
    for (const priority of [0, -1, 1.5, "x", Number.NaN]) {
      const p = plan(withGoals([{ ...savings, priority } as PlanInput["goals"][number], laptop()], 4500000), NOV_10);
      expect(p.goalTooBig!.goals.map((g) => g.name)).toEqual(["Laptop", "Savings"]);
      expect(p.buckets).toEqual(today.buckets);
      expect(p.warnings).toEqual([
        ...today.warnings,
        'The order for "Savings" was not a whole number from 1 up, so it was ignored.',
      ]);
    }
    // Not set at all (null or missing) is no warning.
    const unset = plan(withGoals([{ ...savings, priority: null }, laptop()], 4500000), NOV_10);
    expect(unset.warnings).toEqual(today.warnings);
  });

  it("k. one monthly goal too big: lower the goal or pause it this month", () => {
    // Left ₹2,200: salary ₹40,400 - ₹38,200.
    const p = plan(withGoals([savings], 4040000), NOV_10);
    expect(p.goalTooBig).toEqual({
      needed: 500000,
      left: 220000,
      goals: [{ goalId: "s1", name: "Savings", kind: "monthly", perMonth: 500000, text: "Savings ₹5,000: lower it or pause it this month." }],
      text: "Your Savings goal needs ₹5,000 a month, but only ₹2,200 is left after bills and Emergency money. Lower the goal or pause it this month.",
    });
  });

  it("l. three goals, mixed, user order Trip 1, Laptop 2, Savings 3: one line each, in that order", () => {
    const trip = { id: "t1", name: "Trip", monthlyAmount: 100000, savedAmount: 0 };
    const p = plan(
      withGoals([{ ...savings, priority: 3 }, { ...laptop(), priority: 2 }, { ...trip, priority: 1 }], 4500000),
      NOV_10,
    );
    const lines = [
      "Trip ₹1,000: lower it or pause it this month.",
      "Laptop ₹9,600: lower it or move its date.",
      "Savings ₹5,000: lower it or pause it this month.",
    ];
    expect(p.goalTooBig).toEqual({
      needed: 1560000,
      left: 680000,
      goals: [
        { goalId: "t1", name: "Trip", kind: "monthly", perMonth: 100000, text: lines[0] },
        { goalId: "g1", name: "Laptop", kind: "target", perMonth: 960000, text: lines[1] },
        { goalId: "s1", name: "Savings", kind: "monthly", perMonth: 500000, text: lines[2] },
      ],
      text: `Your goals need ₹15,600 a month, but only ₹6,800 is left after bills and Emergency money. ${lines.join(" ")}`,
    });
  });

  it("m. ₹40,400 salary, Savings only: left is ₹2,200, the same as the Savings bucket", () => {
    const p = plan(withGoals([savings], 4040000), NOV_10);
    expect(p.goalTooBig!.left).toBe(220000);
    expect(p.goalTooBig!.left).toBe(bucket(p, "Savings").planned);
  });

  it("n. Arjun's plain month: left is the same as the Laptop bucket", () => {
    const p = plan(arjun(), NOV_10);
    expect(p.goalTooBig!.left).toBe(680000);
    expect(p.goalTooBig!.left).toBe(bucket(p, "Laptop").planned);
  });

  it("o. ₹45,000 salary, a ₹7,600 monthly goal: too big (only ₹6,800 is really left)", () => {
    const trip = { id: "t1", name: "Trip", monthlyAmount: 760000, savedAmount: 0 };
    const p = plan(withGoals([trip], 4500000), NOV_10);
    expect(p.goalTooBig).toEqual({
      needed: 760000,
      left: 680000,
      goals: [{ goalId: "t1", name: "Trip", kind: "monthly", perMonth: 760000, text: "Trip ₹7,600: lower it or pause it this month." }],
      text: "Your Trip goal needs ₹7,600 a month, but only ₹6,800 is left after bills and Emergency money. Lower the goal or pause it this month.",
    });
  });

  it("p. counted income counts: ₹40,400 salary plus a reliable ₹3,000, Savings fits", () => {
    const input = withGoals([savings], 4040000);
    input.incomes = input.incomes.map((x) => ({ ...x, isReliable: true }));
    const p = plan(input, NOV_10);
    expect(p.money.income).toBe(300000);
    expect(p.goalTooBig).toBeUndefined();
    expect(bucket(p, "Savings").planned).toBe(500000);
  });
});

describe("Pause a monthly goal", () => {
  // Same setup as "Goal too big": Arjun on 10 Nov, cycle 6 Nov to 7 Dec (6 Dec is a Sunday).
  const savings = { id: "s1", name: "Savings", monthlyAmount: 500000, savedAmount: 0 };
  const laptop = () => arjun().goals[0];
  const withGoals = (goals: PlanInput["goals"], salaryAmount: number, events: PlanInput["events"] = []): PlanInput => {
    const input = arjun(events);
    input.goals = goals;
    input.profile = { ...input.profile, salaryAmount };
    return input;
  };
  const withPauses = (input: PlanInput, goalPauses: unknown): PlanInput =>
    ({ ...input, profile: { ...input.profile, goalPauses } }) as PlanInput;
  const NOV_CYCLE = "2026-11-06";

  it("a. Savings has only ₹3,000 this month, paused: nothing into it, the real ₹3,000 stays in spending money", () => {
    const base = withGoals([savings], 4120000);
    const before = plan(base, NOV_10);
    expect(bucket(before, "Savings").planned).toBe(300000);
    const p = plan(withPauses(base, [{ goalId: "s1", cycleStart: NOV_CYCLE }]), NOV_10);
    expect(bucket(p, "Savings")).toMatchObject({ target: 0, planned: 0, left: 0 });
    expect(bucket(p, "Spending money").planned).toBe(
      bucket(before, "Spending money").planned + bucket(before, "Savings").planned,
    );
    expect(p.goalTooBig).toBeUndefined();
    expect(p.decisions.filter((d) => d.from === "goal:s1" || d.to === "goal:s1")).toEqual([
      {
        kind: "cut",
        amount: 300000,
        from: "goal:s1",
        to: "spending",
        sentence: "Paused your Savings goal this month, so ₹3,000 stays in spending money. It starts again on 7 Dec.",
      },
    ]);
    expect(p.goalStatus).toEqual([
      expect.objectContaining({ goalId: "s1", kind: "monthly", neededPerMonth: 500000, canSpare: 0, onTrack: true, text: "paused this month" }),
    ]);
    expect(p.warnings).toEqual(before.warnings);
  });

  it("b. a pause for another cycle changes nothing", () => {
    const base = withGoals([savings], 4040000);
    const p = plan(withPauses(base, [{ goalId: "s1", cycleStart: "2026-10-06" }]), NOV_10);
    expect(p).toEqual(plan(base, NOV_10));
    expect(p.goalTooBig!.goals.map((g) => g.name)).toEqual(["Savings"]);
  });

  it("c. a pause on a dated goal, an unknown goal or a bad date is skipped with a warning; twice is once", () => {
    const base = withGoals([savings, laptop()], 4500000);
    const clean = plan(base, NOV_10);
    const skipped: [unknown, string][] = [
      [{ goalId: "g1", cycleStart: NOV_CYCLE }, "Pause for Laptop was skipped because only a monthly saving goal can be paused."],
      [{ goalId: "nope", cycleStart: NOV_CYCLE }, "Pause 1 was skipped because that goal wasn't found."],
      ["s1", "Pause 1 was skipped because that goal wasn't found."],
      [{ goalId: "s1", cycleStart: "soon" }, "Pause for Savings was skipped because its month isn't a valid date."],
    ];
    for (const [pause, warning] of skipped) {
      const p = plan(withPauses(base, [pause]), NOV_10);
      expect(p.buckets).toEqual(clean.buckets);
      expect(p.decisions).toEqual(clean.decisions);
      expect(p.warnings).toEqual([...clean.warnings, warning]);
    }
    const once = plan(withPauses(base, [{ goalId: "s1", cycleStart: NOV_CYCLE }]), NOV_10);
    const twice = plan(withPauses(base, [{ goalId: "s1", cycleStart: NOV_CYCLE }, { goalId: "s1", cycleStart: NOV_CYCLE }]), NOV_10);
    expect(twice).toEqual(once);
  });

  it("d. Laptop and Savings, Savings paused: Laptop funded as if Savings weren't there, only Laptop in the messages", () => {
    const paused = (input: PlanInput) => withPauses(input, [{ goalId: "s1", cycleStart: NOV_CYCLE }]);
    // Too big: only Laptop is listed.
    const big = plan(paused(withGoals([savings, laptop()], 4500000)), NOV_10);
    const laptopOnly = plan(withGoals([laptop()], 4500000), NOV_10);
    expect(bucket(big, "Laptop")).toEqual(bucket(laptopOnly, "Laptop"));
    expect(big.goalTooBig).toEqual(laptopOnly.goalTooBig);
    expect(big.goalTooBig!.goals.map((g) => g.name)).toEqual(["Laptop"]);
    // Tight: the suggestion takes only from Laptop.
    const events = [ev("expense", 1720000, "2026-11-09")];
    const tight = plan(paused(withGoals([savings, laptop()], 7000000, events)), NOV_10);
    expect(bucket(tight, "Laptop")).toEqual(bucket(plan(withGoals([laptop()], 7000000, events), NOV_10), "Laptop"));
    expect(tight.status).toBe("tight");
    expect(tight.goalSuggestion!.cuts.map((c) => c.name)).toEqual(["Laptop"]);
  });
  // Savings 1, Laptop 2 (user order); Trip 3 when used.
  const s1l2 = () => [{ ...savings, priority: 1 }, { ...laptop(), priority: 2 }];
  const trip = { id: "t1", name: "Trip", monthlyAmount: 200000, savedAmount: 0, priority: 3 };
  const pauseWith = (input: PlanInput, split: unknown) => withPauses(input, [{ goalId: "s1", cycleStart: NOV_CYCLE, split }]);
  const fromSavings = (p: ReturnType<typeof plan>) => p.decisions.filter((d) => d.from === "goal:s1");

  it("e. Savings gets the full ₹5,000, paused: the decision says ₹5,000", () => {
    const p = plan(withPauses(withGoals([savings], 4500000), [{ goalId: "s1", cycleStart: NOV_CYCLE }]), NOV_10);
    expect(fromSavings(p)).toEqual([
      {
        kind: "cut",
        amount: 500000,
        from: "goal:s1",
        to: "spending",
        sentence: "Paused your Savings goal this month, so ₹5,000 stays in spending money. It starts again on 7 Dec.",
      },
    ]);
  });

  it("f. Savings 1, Laptop 2, Laptop short: pausing Savings does not feed Laptop, all ₹5,000 to spending money", () => {
    const base = withGoals(s1l2(), 4500000);
    const before = plan(base, NOV_10);
    expect(bucket(before, "Laptop").planned).toBe(180000);
    const p = plan(withPauses(base, [{ goalId: "s1", cycleStart: NOV_CYCLE }]), NOV_10);
    expect(bucket(p, "Laptop").planned).toBe(180000);
    expect(bucket(p, "Spending money").planned).toBe(bucket(before, "Spending money").planned + 500000);
  });

  it("g. a Custom split of the real ₹3,000: spending money and Laptop", () => {
    const base = withGoals(s1l2(), 4120000);
    const plain = plan(withPauses(base, [{ goalId: "s1", cycleStart: NOV_CYCLE }]), NOV_10);
    const spendBefore = bucket(plan(base, NOV_10), "Spending money").planned;

    const p = plan(pauseWith(base, { spending: 200000, goals: [{ goalId: "g1", amount: 100000 }] }), NOV_10);
    expect(bucket(p, "Laptop").planned).toBe(100000);
    expect(bucket(p, "Spending money").planned).toBe(spendBefore + 200000);
    expect(fromSavings(p)).toEqual([
      { kind: "cut", amount: 200000, from: "goal:s1", to: "spending",
        sentence: "Paused your Savings goal this month, so ₹2,000 stays in spending money. It starts again on 7 Dec." },
      { kind: "cut", amount: 100000, from: "goal:s1", to: "goal:g1", sentence: "₹1,000 of it went to your Laptop goal." },
    ]);
    expect(p.warnings).toEqual(plain.warnings);

    const all = plan(pauseWith(base, { spending: 0, goals: [{ goalId: "g1", amount: 300000 }] }), NOV_10);
    expect(bucket(all, "Laptop").planned).toBe(300000);
    expect(bucket(all, "Spending money").planned).toBe(spendBefore);
    expect(fromSavings(all)).toEqual([
      { kind: "cut", amount: 300000, from: "goal:s1", to: "goal:g1",
        sentence: "Paused your Savings goal this month, so ₹3,000 goes to your Laptop goal. It starts again on 7 Dec." },
    ]);
    expect(all.warnings).toEqual(plain.warnings);
  });

  it("h. split changes: less freed, more freed, more than a goal needs, bad splits", () => {
    // Less freed: ₹2,500, split for ₹3,000.
    const less = withGoals(s1l2(), 4070000);
    const lessSpend = bucket(plan(less, NOV_10), "Spending money").planned;
    const p1 = plan(pauseWith(less, { spending: 200000, goals: [{ goalId: "g1", amount: 100000 }] }), NOV_10);
    expect(bucket(p1, "Laptop").planned).toBe(100000);
    expect(bucket(p1, "Spending money").planned).toBe(lessSpend + 150000);
    expect(p1.warnings).toContain("Your split for Savings was for ₹3,000, but it had ₹2,500 this month, so spending money got ₹1,500.");

    // Freed less than the goal parts: Trip (bottom) gives back first.
    const withTrip = withGoals([...s1l2(), trip], 4070000);
    const tripSpend = bucket(plan(withTrip, NOV_10), "Spending money").planned;
    const p2 = plan(
      pauseWith(withTrip, { spending: 0, goals: [{ goalId: "g1", amount: 200000 }, { goalId: "t1", amount: 100000 }] }),
      NOV_10,
    );
    expect(bucket(p2, "Laptop").planned).toBe(200000);
    expect(bucket(p2, "Trip").planned).toBe(50000);
    expect(bucket(p2, "Spending money").planned).toBe(tripSpend);
    expect(fromSavings(p2)).toEqual([
      { kind: "cut", amount: 200000, from: "goal:s1", to: "goal:g1",
        sentence: "Paused your Savings goal this month, so ₹2,000 goes to your Laptop goal. It starts again on 7 Dec." },
      { kind: "cut", amount: 50000, from: "goal:s1", to: "goal:t1", sentence: "₹500 of it went to your Trip goal." },
    ]);
    expect(p2.warnings).toContain("Your split for Savings was for ₹3,000, but it had ₹2,500 this month, so spending money got ₹0.");

    // More freed: ₹3,000, split for ₹2,500.
    const more = withGoals(s1l2(), 4120000);
    const moreSpend = bucket(plan(more, NOV_10), "Spending money").planned;
    const p3 = plan(pauseWith(more, { spending: 200000, goals: [{ goalId: "g1", amount: 50000 }] }), NOV_10);
    expect(bucket(p3, "Laptop").planned).toBe(50000);
    expect(bucket(p3, "Spending money").planned).toBe(moreSpend + 250000);
    expect(p3.warnings).toContain("Your split for Savings was for ₹2,500, but it had ₹3,000 this month, so spending money got ₹2,500.");

    // More than Laptop still needs (gap ₹1,000).
    const gap = withGoals(s1l2(), 5180000);
    const gapBefore = plan(gap, NOV_10);
    expect(bucket(gapBefore, "Laptop").planned).toBe(860000);
    const p4 = plan(pauseWith(gap, { spending: 200000, goals: [{ goalId: "g1", amount: 300000 }] }), NOV_10);
    expect(bucket(p4, "Laptop").planned).toBe(960000);
    expect(bucket(p4, "Spending money").planned).toBe(bucket(gapBefore, "Spending money").planned + 400000);
    expect(p4.warnings).toContain("Your split for Savings gave Laptop more than it still needs, so ₹2,000 of it stays in spending money.");
    expect(p4.warnings.some((w) => w.includes("was for"))).toBe(false);

    // Bad splits: the pause stays, all ₹3,000 to spending money.
    const plain = plan(withPauses(more, [{ goalId: "s1", cycleStart: NOV_CYCLE }]), NOV_10);
    const bad = [
      { spending: 0, goals: [{ goalId: "nope", amount: 300000 }] },
      { spending: 0, goals: [{ goalId: "s1", amount: 300000 }] },
      { spending: -100, goals: [] },
    ];
    for (const split of bad) {
      const p = plan(pauseWith(more, split), NOV_10);
      expect(p.buckets).toEqual(plain.buckets);
      expect(p.decisions).toEqual(plain.decisions);
      expect(p.warnings).toEqual([...plain.warnings, "Your split for Savings was skipped, so its money stays in spending money."]);
    }
  });

  it("i. Savings has nothing this month, paused: no pause decision, still paused this month", () => {
    const p = plan(withPauses(withGoals([savings], 3820000), [{ goalId: "s1", cycleStart: NOV_CYCLE }]), NOV_10);
    expect(p.decisions.filter((d) => d.from === "goal:s1" || d.to === "goal:s1")).toEqual([]);
    expect(p.goalStatus).toEqual([expect.objectContaining({ goalId: "s1", onTrack: true, text: "paused this month" })]);
  });
});
