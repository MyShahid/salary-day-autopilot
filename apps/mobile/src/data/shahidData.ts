// Shahid's real salary, bills and goal as engine input (task 027). Money is whole paise (₹1 = 100).
// No saving yet: the data lives in code (PLAN section 6, 2 Dec). The engine does all the maths.

import type { EngineBill, ISODate, PlanInput } from '@spendura/engine';

import type { IconName } from '@/data/fakeHome';

// Airtel is every 28 days, but the engine has no 28-day bills yet. Day 29 keeps it inside both the
// 30 Oct to 30 Nov cycle (report 018) and the 30 Nov to 30 Dec cycle (due 29 Dec).
const bills: EngineBill[] = [
  { id: 'claude', name: 'Claude subscription', amount: 239900, dueDay: 2, frequency: 'monthly', priority: 1, isVariable: false, kind: 'bill' },
  { id: 'bike-emi', name: 'Bike EMI', amount: 568800, dueDay: 3, frequency: 'monthly', priority: 2, isVariable: false, kind: 'emi' },
  { id: 'airfiber', name: 'AirFiber', amount: 70682, dueDay: 16, frequency: 'monthly', priority: 3, isVariable: false, kind: 'bill' },
  { id: 'airtel', name: 'Airtel', amount: 35090, dueDay: 29, frequency: 'monthly', priority: 4, isVariable: false, kind: 'bill' },
];

// Icon per bucket id. Preset bill types get their icon automatically; custom bills pick one (PLAN, 28 Nov).
export const bucketIcons: Record<string, IconName> = {
  'bill:claude': 'sparkles-outline',
  'bill:bike-emi': 'cash-outline',
  'bill:airfiber': 'wifi-outline',
  'bill:airtel': 'phone-portrait-outline',
  'goal:savings': 'flag-outline',
  buffer: 'shield-checkmark-outline',
};

export function shahidPlanInput({
  balance,
  balanceAsOf,
  savingsDeadline,
}: {
  balance: number;
  balanceAsOf: ISODate;
  // Savings is ₹5,000 a month (PLAN 26 Nov). The engine needs a target and deadline, so the
  // deadline is 12 paydays ahead of the cycle: ₹60,000 over 12 paydays = ₹5,000 (engine works it out).
  savingsDeadline: ISODate;
}): PlanInput {
  return {
    profile: { salaryAmount: 3000000, payDay: 30, currentBalance: balance, balanceAsOf },
    bills,
    incomes: [],
    goals: [
      { id: 'savings', name: 'Savings', targetAmount: 6000000, savedAmount: 0, deadline: savingsDeadline },
    ],
    events: [],
    settings: { emergencyBuffer: 100000 },
  };
}

// Home: Shahid's real balance on 3 Dec, after the Claude subscription (2 Dec) and the Bike EMI
// (cut the night of 2 Dec) went out (Shahid, 3 Dec: ₹18,000 was before the EMI, so ₹12,312 now).
export const homeInput = shahidPlanInput({
  balance: 1231200,
  balanceAsOf: '2026-12-03',
  savingsDeadline: '2027-11-30',
});

// Style check "Engine check" card: the 28 Nov known-answer check (report 018).
// Deadline 29 Oct, not report 018's 30 Oct: 30 Oct 2027 is a Saturday, so since task 024 payday is
// Fri 29 Oct and a 30 Oct deadline counts 13 paydays (₹4,615.39). 29 Oct gives 12 (₹5,000), see report 027.
export const engineCheckToday: ISODate = '2026-11-28';
export const engineCheckBalances = [900000, 680000, 20000];
export function engineCheckInput(balance: number): PlanInput {
  return shahidPlanInput({ balance, balanceAsOf: engineCheckToday, savingsDeadline: '2027-10-29' });
}
