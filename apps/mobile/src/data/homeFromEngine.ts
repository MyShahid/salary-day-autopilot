// Engine Plan -> Home screen data (task 027). No money maths: every amount is an engine number.
// One display total: the kept line adds up the Set aside rows the engine planned (see keptTotal).

import {
  floorToRupees,
  formatDate,
  parseISODate,
  type DecisionKind,
  type ISODate,
  type Plan,
} from '@spendura/engine';

import { bucketIcons } from '@/data/shahidData';
import type { Decision, HomeData, IconName, SetAside } from '@/data/fakeHome';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const decisionIcons: Record<DecisionKind, IconName> = {
  already_paid: 'checkmark-done-outline',
  reserve: 'lock-closed-outline',
  cut: 'play-skip-forward-outline',
  shortfall: 'alert-circle-outline',
  count_income: 'trending-up-outline',
  skip_income: 'remove-circle-outline',
  cover_expense: 'receipt-outline',
};

// "Mon 30 Nov"
function dayAndDate(date: ISODate, today: ISODate): string {
  const p = parseISODate(date);
  if (!p) return date;
  const weekday = WEEKDAYS[new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay()];
  return `${weekday} ${formatDate(date, today)}`;
}

// "29 December", for screen readers.
function spokenDate(date: ISODate): string {
  const p = parseISODate(date);
  return p ? `${p.day} ${MONTHS_LONG[p.month - 1]}` : date;
}

export function homeFromEngine(plan: Plan): HomeData {
  const { today, cycle } = plan;
  const bucketName = (id: string) => plan.buckets.find((b) => b.id === id)?.name ?? id;
  const salaryDay = dayAndDate(cycle.end, today);
  const days = cycle.daysLeft === 1 ? '1 day' : `${cycle.daysLeft} days`;

  // Paid this cycle: bills the engine treated as already paid.
  const paid = plan.decisions
    .filter((d) => d.kind === 'already_paid')
    .map((d) => ({
      icon: bucketIcons[d.from] ?? 'receipt-outline',
      title: bucketName(d.from),
      amount: d.amount,
    }));

  // Set aside: every bucket but spending money that got real money.
  const kept = plan.buckets.filter((b) => b.kind !== 'spending' && b.planned > 0);
  const setAsides: SetAside[] = kept.map((b) => ({
    icon: bucketIcons[b.id] ?? 'receipt-outline',
    title: b.kind === 'goal' ? `Goal: ${b.name}` : b.name,
    amount: b.planned,
    due: b.dueDates[0]
      ? { short: formatDate(b.dueDates[0], today), spoken: spokenDate(b.dueDates[0]) }
      : undefined,
  }));
  // Display total of engine numbers (the rows above), not new money logic.
  const keptTotal = kept.reduce((sum, b) => sum + b.planned, 0);
  const onlyBills = kept.every((b) => b.kind !== 'goal' && b.kind !== 'buffer');

  const spending = plan.buckets.find((b) => b.kind === 'spending');

  const decisions: Decision[] = plan.decisions.map((d) => ({
    icon: decisionIcons[d.kind],
    title: d.sentence,
    amount: d.amount,
  }));

  return {
    status: plan.status,
    daysLine: `${days} until your salary · ${salaryDay}`,
    balance: plan.money.openingBalance,
    shortBanner:
      plan.status === 'short'
        ? [
            'Short by ',
            { paise: plan.shortfall },
            '. Bills come first, so safe to spend is ',
            { paise: plan.safeToSpendToday },
            ' until salary.',
          ]
        : undefined,
    safeToSpend: floorToRupees(plan.safeToSpendToday),
    paid,
    keptLine: [
      { paise: keptTotal },
      onlyBills ? ' is needed for bills' : ' is spread across bills, savings and emergency money',
    ],
    setAsides,
    freeLine: [{ paise: spending?.left ?? 0 }, ' is free to use'],
    decisions,
    salaryLine: `On salary day (${salaryDay}), bills get first priority, then savings, then spending.`,
  };
}
