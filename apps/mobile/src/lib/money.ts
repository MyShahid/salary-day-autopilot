// Money display helpers. Money is whole rupees. No decimals, no minus sign.
// A negative amount is said in words by the caller ("Short by ₹2,300"), so the sign is dropped here.

const rupeeFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

function grouped(amount: number): string {
  return rupeeFormat.format(Math.abs(amount));
}

// 125000 -> "₹1,25,000"
export function formatRupees(amount: number): string {
  return `₹${grouped(amount)}`;
}

// 640 -> "640 rupees", for accessibilityLabel.
export function rupeesLabel(amount: number): string {
  return `${grouped(amount)} rupees`;
}

// A sentence with money in it: plain text parts and amounts.
export type Phrase = (string | { rupees: number })[];

export function phraseText(phrase: Phrase): string {
  return phrase.map((p) => (typeof p === 'string' ? p : formatRupees(p.rupees))).join('');
}

export function phraseLabel(phrase: Phrase): string {
  return phrase.map((p) => (typeof p === 'string' ? p : rupeesLabel(p.rupees))).join('');
}
