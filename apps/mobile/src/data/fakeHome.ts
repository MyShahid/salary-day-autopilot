// Fake Home data for the design review (task 013). No engine yet.
// Shahid's real bills and salary, a made-up bank balance and hand-worked numbers. Not engine output.
// Today is 28 Nov, cycle 30 Oct to 30 Nov (Mon), 2 days left. Safe to spend = (balance - set-asides) / 2 days, rounded down.
// Okay balance 9,000. Tight balance 6,800. Short balance 200.

import type Ionicons from '@expo/vector-icons/Ionicons';

import type { Status } from '@/components/StatusChip';
import type { Phrase } from '@/lib/money';

// Icon name from Ionicons. Preset bill types get their icon automatically; custom bills pick one (PLAN, 28 Nov).
export type IconName = keyof typeof Ionicons.glyphMap;

export type SetAside = {
  icon: IconName;
  title: string;
  amount: number;
  // Short form on screen ("15 Nov") and spoken form for screen readers ("15 November").
  due?: { short: string; spoken: string };
};

// One row in the "What I did for you" box: icon, what, why, and the amount if there is one.
export type Decision = {
  icon: IconName;
  title: string;
  reason: string;
  amount?: number;
};

export type HomeData = {
  status: Status;
  // Shown in the safe to spend card, under the chip.
  daysLine: string;
  // Bank balance, the whole account. Shown at the top of Home.
  balance: number;
  shortBanner?: Phrase;
  safeToSpend: number;
  paid: { icon: IconName; title: string; amount: number }[];
  // Set aside section: kept line above the list, free box below it.
  keptLine: Phrase;
  setAsides: SetAside[];
  freeLine: Phrase;
  decisions: Decision[];
  salaryLine: string;
};

const daysLine = '2 days until your salary · Mon 30 Nov';
const salaryLine =
  'On salary day (Mon 30 Nov), bills get first priority, then savings, then spending.';
// Claude subscription (2nd), Bike EMI (3rd) and AirFiber (16th) are already paid this cycle.
// Paid bills are already out of the balance, so adding Claude (PLAN, 2 Dec) changes no number below.
// AirFiber is 706.82. Money is whole rupees until the paise tasks, so it shows 707.
const paid: HomeData['paid'] = [
  { icon: 'sparkles-outline', title: 'Claude subscription', amount: 2399 },
  { icon: 'cash-outline', title: 'Bike EMI', amount: 5688 },
  { icon: 'wifi-outline', title: 'AirFiber', amount: 707 },
];

// Airtel is every 28 days with no date known yet, so it is kept this cycle.
const airtel: SetAside = { icon: 'phone-portrait-outline', title: 'Airtel', amount: 351 };
const goalSavings: SetAside = { icon: 'flag-outline', title: 'Goal: Savings', amount: 5000 };
const emergency: SetAside = {
  icon: 'shield-checkmark-outline',
  title: 'Emergency money',
  amount: 1000,
};

const keptAirtel: Decision = {
  icon: 'lock-closed-outline',
  title: 'Kept for Airtel',
  reason: 'No date yet, so it stays set aside',
  amount: 351,
};
const putSavings: Decision = {
  icon: 'trending-up-outline',
  title: 'Put in Savings',
  reason: 'After bills were covered',
  amount: 5000,
};

// Set-asides 6,351 = Airtel 351 + Savings 5,000 + Emergency money 1,000.
// 9,000 - 6,351 = 2,649 free. 2,649 / 2 = 1,324 (1,324.5 rounded down).
const okay: HomeData = {
  status: 'okay',
  daysLine,
  balance: 9000,
  safeToSpend: 1324,
  paid,
  keptLine: [{ rupees: 6351 }, ' is spread across bills, savings and emergency money'],
  setAsides: [airtel, goalSavings, emergency],
  freeLine: [{ rupees: 2649 }, ' is free to use'],
  decisions: [keptAirtel, putSavings],
  salaryLine,
};

// 6,800 - 6,351 = 449 free. 449 / 2 = 224 (224.5 rounded down).
const tight: HomeData = {
  status: 'tight',
  daysLine,
  balance: 6800,
  safeToSpend: 224,
  paid,
  keptLine: [{ rupees: 6351 }, ' is spread across bills, savings and emergency money'],
  setAsides: [airtel, goalSavings, emergency],
  freeLine: [{ rupees: 449 }, ' is free to use'],
  decisions: [keptAirtel, putSavings],
  salaryLine,
};

// 200 - 351 Airtel = short by 151. Savings and Emergency money are skipped. Safe to spend 0, never negative.
const short: HomeData = {
  status: 'short',
  daysLine,
  balance: 200,
  shortBanner: [
    'Short by ',
    { rupees: 151 },
    '. Bills come first, so safe to spend is ',
    { rupees: 0 },
    ' until salary.',
  ],
  safeToSpend: 0,
  paid,
  keptLine: [{ rupees: 351 }, ' is needed for bills'],
  setAsides: [airtel],
  freeLine: [{ rupees: 0 }, ' is free to use'],
  decisions: [
    keptAirtel,
    {
      icon: 'play-skip-forward-outline',
      title: 'Skipped Savings and Emergency money',
      reason: 'So bills stay covered this cycle',
    },
  ],
  salaryLine,
};

export const fakeHome: Record<Status, HomeData> = { okay, tight, short };
