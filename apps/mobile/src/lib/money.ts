// Money display helpers. Formatting comes from the engine (@spendura/engine), no maths here.
// Rows and sentences show exact paise ("₹706.82", "₹640"). Only the big Safe to spend number is whole rupees.
// A negative amount is said in words by the caller ("Short by ₹151"), so the sign is dropped here.

import { formatPaise, formatRupees as engineRupees } from '@spendura/engine';

// Whole rupees, for the big number only. 125000 -> "₹1,25,000"
export function formatRupees(rupees: number): string {
  return engineRupees(Math.abs(rupees));
}

// 640 -> "640 rupees", for accessibilityLabel.
export function rupeesLabel(rupees: number): string {
  return `${formatRupees(rupees).slice(1)} rupees`;
}

// Paise. 70682 -> "₹706.82", 64000 -> "₹640"
export function formatMoney(paise: number): string {
  return formatPaise(Math.abs(paise));
}

// Paise, for accessibilityLabel. 70682 -> "706 rupees 82 paise", 64000 -> "640 rupees"
export function moneyLabel(paise: number): string {
  const [rupees, rest] = formatMoney(paise).slice(1).split('.');
  return rest ? `${rupees} rupees ${Number(rest)} paise` : `${rupees} rupees`;
}

// A sentence with money in it: plain text parts and amounts in paise.
export type Phrase = (string | { paise: number })[];

export function phraseText(phrase: Phrase): string {
  return phrase.map((p) => (typeof p === 'string' ? p : formatMoney(p.paise))).join('');
}

export function phraseLabel(phrase: Phrase): string {
  return phrase.map((p) => (typeof p === 'string' ? p : moneyLabel(p.paise))).join('');
}
