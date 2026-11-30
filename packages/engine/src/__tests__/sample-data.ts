import type { EngineBill, EngineGoal, EngineIncome, EngineProfile } from "../types";

// Test copy of the web app's sign-up sample rows (src/lib/sample-data.ts), without Prisma.
// Money is whole rupees here; fixtures.ts converts it to paise.

function nextYearIndia(now: Date): number {
  const year = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", year: "numeric" }).format(now);
  return Number(year) + 1;
}

export function buildSampleData(now: Date) {
  const profile: EngineProfile = { salaryAmount: 45000, payDay: 7, currentBalance: 0 };
  const bills: Omit<EngineBill, "id">[] = [
    { name: "Rent", amount: 15000, dueDay: 1, frequency: "monthly", priority: 1, isVariable: false },
    { name: "Bike EMI", amount: 6000, dueDay: 5, frequency: "monthly", priority: 2, isVariable: false },
    { name: "Money sent home", amount: 5000, dueDay: 10, frequency: "monthly", priority: 3, isVariable: false },
    { name: "Phone and internet", amount: 1000, dueDay: 10, frequency: "monthly", priority: 4, isVariable: false },
    { name: "Groceries and commute", amount: 8000, dueDay: 1, frequency: "monthly", priority: 5, isVariable: true },
    { name: "Credit card", amount: 0, dueDay: 22, frequency: "monthly", priority: 6, isVariable: true },
    { name: "Bike insurance", amount: 4800, dueDay: 15, dueMonth: 2, frequency: "yearly", priority: 7, isVariable: false },
  ];
  const incomes: Omit<EngineIncome, "id">[] = [
    { name: "Roommate share", amount: 3000, expectedDay: 15, frequency: "monthly", isReliable: false },
  ];
  const goals: Omit<EngineGoal, "id">[] = [
    {
      name: "Laptop",
      targetAmount: 60000,
      savedAmount: 12000,
      deadline: new Date(Date.UTC(nextYearIndia(now), 3, 1)), // 1 April next year
    },
  ];
  return { profile: { create: profile }, bills: { create: bills }, incomes: { create: incomes }, goals: { create: goals } };
}
