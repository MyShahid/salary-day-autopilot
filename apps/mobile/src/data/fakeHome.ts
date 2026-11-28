// Fake Home data for the design review (task 013). No engine yet.
// Shahid's real bills and salary, a made-up bank balance and hand-worked numbers. Not engine output.
// Today is 26 Nov, cycle 30 Oct to 30 Nov. Safe to spend = (balance - set-asides) / 4 days, rounded down.
// Okay balance 9,000. Tight balance 6,800. Short balance 200.

import type { Status } from '@/components/StatusChip';
import type { Phrase } from '@/lib/money';

export type SetAside = {
  title: string;
  amount: number;
  // Short form on screen ("15 Nov") and spoken form for screen readers ("15 November").
  due?: { short: string; spoken: string };
};

export type HomeData = {
  status: Status;
  daysLine: string;
  shortBanner?: Phrase;
  safeToSpend: number;
  sentence: Phrase;
  note?: string;
  setAsides: SetAside[];
  paid: string[];
  decisions: Phrase[];
  salaryLine: string;
};

const daysLine = '4 days to salary (30 Nov)';
const salaryLine = 'Salary on 30 Nov refills set-asides first.';
// Bike EMI (3rd) and AirFiber (16th) are already paid this cycle.
const paid = ['Bike EMI', 'AirFiber'];

// Airtel is every 28 days with no date known yet, so it is kept this cycle.
const airtel: SetAside = { title: 'Airtel', amount: 351 };
const goalSavings: SetAside = { title: 'Goal: Savings', amount: 5000 };
const emergency: SetAside = { title: 'Emergency money', amount: 1000 };

const keptAirtel: Phrase = [
  'Kept ',
  { rupees: 351 },
  ' for Airtel. No date yet, so it stays set aside this cycle.',
];
const putSavings: Phrase = ['Put ', { rupees: 5000 }, ' in Savings after bills.'];

// 9,000 - 6,351 = 2,649 left. 2,649 / 4 = 662.
const okay: HomeData = {
  status: 'okay',
  daysLine,
  safeToSpend: 662,
  sentence: [{ rupees: 2649 }, ' is left after bills and goals, spread over 4 days.'],
  setAsides: [airtel, goalSavings, emergency],
  paid,
  decisions: [keptAirtel, putSavings],
  salaryLine,
};

// 6,800 - 6,351 = 449 left. 449 / 4 = 112.
const tight: HomeData = {
  status: 'tight',
  daysLine,
  safeToSpend: 112,
  sentence: [{ rupees: 449 }, ' is left after bills and goals, spread over 4 days.'],
  note: 'Money is low until salary. Small spends add up, so go slow.',
  setAsides: [airtel, goalSavings, emergency],
  paid,
  decisions: [keptAirtel, putSavings],
  salaryLine,
};

// 200 - 351 Airtel = short by 151. Savings and Emergency money are skipped.
const short: HomeData = {
  status: 'short',
  daysLine,
  shortBanner: [
    'Short by ',
    { rupees: 151 },
    '. Bills come first, so safe to spend is ',
    { rupees: 0 },
    ' until salary.',
  ],
  safeToSpend: 0,
  sentence: [{ rupees: 0 }, ' is left after bills and goals, spread over 4 days.'],
  setAsides: [airtel],
  paid,
  decisions: [keptAirtel, ['Skipped Savings and Emergency money this cycle so bills stay covered.']],
  salaryLine,
};

export const fakeHome: Record<Status, HomeData> = { okay, tight, short };
