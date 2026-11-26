// Fake Home data for the design review (task 011). No engine yet.
// Okay and short values are from docs/design/wireframes.md "Home". Tight copy was written by Claude (26 Nov).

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

const daysLine = '18 days to salary (1 Dec)';
const salaryLine = 'Salary on 1 Dec refills set-asides first.';
const paid = ['Rent', 'EMI', 'Internet'];

const electricity: SetAside = {
  title: 'Electricity',
  amount: 1200,
  due: { short: '15 Nov', spoken: '15 November' },
};
const phone: SetAside = {
  title: 'Phone',
  amount: 399,
  due: { short: '20 Nov', spoken: '20 November' },
};
const goalTrip: SetAside = { title: 'Goal: Trip', amount: 2000 };
const buffer: SetAside = { title: 'Buffer', amount: 1000 };

const keptElectricity: Phrase = ['Kept ', { rupees: 1200 }, ' for electricity, due before salary.'];
const skippedTrip: Phrase = ['Skipped Trip this cycle so bills stay covered.'];

const okay: HomeData = {
  status: 'okay',
  daysLine,
  safeToSpend: 640,
  sentence: [{ rupees: 11520 }, ' is left after bills and goals, spread over 18 days.'],
  setAsides: [electricity, phone, goalTrip, buffer],
  paid,
  decisions: [keptElectricity, ['Put ', { rupees: 2000 }, ' in Trip after bills.']],
  salaryLine,
};

const tight: HomeData = {
  status: 'tight',
  daysLine,
  safeToSpend: 120,
  sentence: [{ rupees: 2160 }, ' is left after bills and goals, spread over 18 days.'],
  note: 'Money is low until salary. Small spends add up, so go slow.',
  setAsides: [electricity, phone, buffer],
  paid,
  decisions: [keptElectricity, skippedTrip],
  salaryLine,
};

// Short: only the banner copy, ₹0 and 2300 are from the wireframe. The rest is INFERRED fake data.
const short: HomeData = {
  status: 'short',
  daysLine,
  shortBanner: [
    'Short by ',
    { rupees: 2300 },
    '. Bills come first, so safe to spend is ',
    { rupees: 0 },
    ' until salary.',
  ],
  safeToSpend: 0,
  sentence: [{ rupees: 0 }, ' is left after bills and goals, spread over 18 days.'],
  setAsides: [electricity, phone],
  paid,
  decisions: [keptElectricity, skippedTrip],
  salaryLine,
};

export const fakeHome: Record<Status, HomeData> = { okay, tight, short };
