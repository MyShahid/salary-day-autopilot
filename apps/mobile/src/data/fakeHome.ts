// Home screen data shape. Since task 027 it is filled from the engine Plan (data/homeFromEngine.ts).
// The fake numbers from task 013 are gone. Money is whole paise, except safeToSpend (whole rupees).

import type Ionicons from '@expo/vector-icons/Ionicons';

import type { Status } from '@/components/StatusChip';
import type { Phrase } from '@/lib/money';

// Icon name from Ionicons. Preset bill types get their icon automatically; custom bills pick one (PLAN, 28 Nov).
export type IconName = keyof typeof Ionicons.glyphMap;

export type SetAside = {
  icon: IconName;
  title: string;
  // Paise.
  amount: number;
  // Short form on screen ("15 Nov") and spoken form for screen readers ("15 November").
  due?: { short: string; spoken: string };
};

// One row in the "What I did for you" box: icon, what, why, and the amount if there is one.
export type Decision = {
  icon: IconName;
  title: string;
  reason?: string;
  // Paise.
  amount?: number;
};

export type HomeData = {
  status: Status;
  // Shown in the safe to spend card, under the chip.
  daysLine: string;
  // Bank balance in paise, the whole account. Shown at the top of Home.
  balance: number;
  shortBanner?: Phrase;
  // Whole rupees, rounded down (the big number).
  safeToSpend: number;
  // Paise.
  paid: { icon: IconName; title: string; amount: number }[];
  // Set aside section: kept line above the list, free box below it.
  keptLine: Phrase;
  setAsides: SetAside[];
  freeLine: Phrase;
  decisions: Decision[];
  salaryLine: string;
};
