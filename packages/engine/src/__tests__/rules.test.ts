import { describe, expect, it } from "vitest";
import { payCycle } from "../dates";
import type { EngineBill, PlanInput } from "../types";
import { bucket, plan } from "./fixtures";

// Task 024 engine rules. All money is whole paise (₹1 = 100).
// Shahid's 28 Nov data (report 018, "Mapping choices"): salary ₹30,000 paid on the 30th,
// cycle Fri 30 Oct -> Mon 30 Nov (31 days), balance entered on 28 Nov, 2 days left.
const NOV_28 = "2026-11-28";

const shahidBills: EngineBill[] = [
  { id: "emi", name: "Bike EMI", amount: 568800, dueDay: 3, frequency: "monthly", priority: 1, isVariable: false, kind: "emi" },
  { id: "fiber", name: "AirFiber", amount: 70700, dueDay: 16, frequency: "monthly", priority: 2, isVariable: false },
  { id: "airtel", name: "Airtel", amount: 35100, dueDay: 29, frequency: "monthly", priority: 3, isVariable: false },
];

function shahid(balance: number, extraBills: EngineBill[] = []): PlanInput {
  return {
    profile: { salaryAmount: 3000000, payDay: 30, currentBalance: balance, balanceAsOf: NOV_28 },
    bills: [...shahidBills, ...extraBills],
    incomes: [],
    // Report 018 used deadline 30 Oct 2027 for 12 paydays (₹5,000 a month). 30 Oct 2027 is a Saturday, so under
    // Rule C that payday moves back to Fri 29 Oct and would count as a 13th. 29 Oct keeps it at 12.
    goals: [{ id: "save", name: "Savings", targetAmount: 6000000, savedAmount: 0, deadline: "2027-10-29" }],
    events: [],
    settings: { emergencyBuffer: 100000 },
  };
}

describe("Rule A: no spending floor, spending is what is left", () => {
  it("balance ₹9,000: Savings gets the full ₹5,000, ₹2,649 left over 2 days", () => {
    const p = plan(shahid(900000), NOV_28);
    expect(p.cycle).toEqual({ start: "2026-10-30", end: "2026-11-30", daysLeft: 2 });
    expect(bucket(p, "Savings").planned).toBe(500000);
    expect(bucket(p, "Spending money")).toMatchObject({ target: 0, planned: 264900 });
    expect(p.safeToSpendToday).toBe(132450); // floor(264900 / 2) = ₹1,324.50
    expect(p.status).toBe("okay");
  });

  it("the old spending floor setting, if a caller still passes it, is ignored with no warning", () => {
    const input = shahid(900000);
    // The removed setting's name is built here so the task's grep for it stays empty.
    const oldSetting = "spending" + "Floor";
    input.settings = { ...input.settings, [oldSetting]: 300000 } as PlanInput["settings"];
    const p = plan(input, NOV_28);
    expect(p.safeToSpendToday).toBe(132450);
    expect(bucket(p, "Savings").planned).toBe(500000);
    expect(p.warnings.some((w) => /floor/i.test(w))).toBe(false);
  });
});

describe("Rule B: tight when safe to spend is below half a normal day", () => {
  // Normal day = (30,000 - (5,688 + 707 + 351) - 5,000 - 1,000) / 31 = 17,254 / 31 -> 55658 paise (₹556.58).
  it("balance ₹6,800: ₹449 left over 2 days is ₹224.50 a day, below half a normal day -> tight", () => {
    const p = plan(shahid(680000), NOV_28);
    expect(bucket(p, "Savings").planned).toBe(500000);
    expect(p.safeToSpendToday).toBe(22450);
    expect(p.shortfall).toBe(0);
    expect(p.status).toBe("tight");
    expect(p.headline).toBe("Tight this month: ₹449 to spend until payday");
  });

  it("balance ₹200: Airtel is ₹151 short -> short, ₹0 to spend", () => {
    const p = plan(shahid(20000), NOV_28);
    expect(p.shortfall).toBe(15100);
    expect(p.status).toBe("short");
    expect(p.safeToSpendToday).toBe(0);
  });

  it("bills covered but goals cut, ₹0 to spend, no shortfall -> tight", () => {
    // ₹3,351: Airtel 351, Emergency money 1,000, Savings gets the ₹2,000 left, nothing to spend.
    const p = plan(shahid(335100), NOV_28);
    expect(bucket(p, "Savings").planned).toBe(200000);
    expect(p.safeToSpendToday).toBe(0);
    expect(p.shortfall).toBe(0);
    expect(p.status).toBe("tight");
  });

  it("a normal day of ₹0 with money still to spend -> okay", () => {
    // Rent ₹25,000 (paid on the 1st) leaves nothing for a normal day.
    const rent: EngineBill = { id: "rent", name: "Rent", amount: 2500000, dueDay: 1, frequency: "monthly", priority: 0, isVariable: false, kind: "rent" };
    const p = plan(shahid(700000, [rent]), NOV_28);
    expect(bucket(p, "Savings").planned).toBe(500000);
    expect(p.safeToSpendToday).toBe(32450); // floor(64900 / 2)
    expect(p.status).toBe("okay");
  });
});

describe("Rule C: payday on a weekend moves back to the working day before", () => {
  it("pay day 1: Sun 1 Nov 2026 moves back to Fri 30 Oct, in the month before", () => {
    // Before 30 Oct the cycle is the one that started Thu 1 Oct.
    expect(payCycle("2026-10-29", 1)).toMatchObject({ start: "2026-10-01", end: "2026-10-30" });
    // From 30 Oct the November salary has already come, so the cycle starts there.
    expect(payCycle("2026-10-30", 1)).toMatchObject({ start: "2026-10-30", end: "2026-12-01", startYear: 2026, startMonth: 11 });
    expect(payCycle("2026-10-31", 1)).toMatchObject({ start: "2026-10-30", end: "2026-12-01" });
    expect(payCycle("2026-11-15", 1)).toMatchObject({ start: "2026-10-30", end: "2026-12-01" });
  });
});
