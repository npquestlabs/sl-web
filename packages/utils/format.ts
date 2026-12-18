/** How money, dates and names are written, the same in every app */

const SYMBOLS: Record<string, string> = { GHS: 'GH₵' };

/** "1500.00" → "GH₵ 1,500" (pesewas only when there are some) */
export function formatMoney(
  amount: string | number | null | undefined,
  currency?: string | null,
): string {
  if (amount === null || amount === undefined || amount === '')
    return 'Not set';
  const value = Number(amount);
  const digits = Number.isInteger(value) ? 0 : 2;
  const number = value.toLocaleString('en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const code = currency ?? 'GHS';
  return `${SYMBOLS[code] ?? code} ${number}`;
}

/** "5 Jan 2027". The month in words: 05/01 means different days to different people */
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return 'Not set';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

/** "5 Jan 2027, 14:00", for visits */
export function formatDateTime(date: string | Date): string {
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
  return `${formatDate(date)}, ${time}`;
}

/** The first line of a longer text, cut at a word: enough to recognise it */
export function shorten(text: string, max: number): string {
  const line = text.trim().split('\n')[0]!.trim();
  if (line.length <= max) return line;
  const cut = line.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ') > max / 2 ? cut.lastIndexOf(' ') : max)}...`;
}

export const fullName = (p: { firstName: string; lastName: string }) =>
  `${p.firstName} ${p.lastName}`.trim();

/** "APARTMENT" → "Apartment" */
export function sentenceCase(value: string): string {
  const words = value.toLowerCase().replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

/** How often rent is paid */
export const RENT_PERIODS = {
  MONTHLY: { name: 'month', months: 1 },
  QUARTERLY: { name: '3 months', months: 3 },
  BIANNUAL: { name: '6 months', months: 6 },
  YEARLY: { name: 'year', months: 12 },
} as const;

/**
 * The last day of a lease that starts on `start` ("2027-01-31") and runs for
 * `months`: 1 Jan for 12 months ends 31 Dec.
 */
export function leaseEnd(start: string, months: number): string {
  const [y, m, d] = start.split('-').map(Number) as [number, number, number];
  // A short month has no 31st: stop at its last day rather than spill over
  const lastDay = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  const end = new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay + 1)));
  end.setUTCDate(end.getUTCDate() - 1);
  return end.toISOString().slice(0, 10);
}

export const ID_TYPES = {
  GH_CARD: 'Ghana Card',
  PASSPORT: 'Passport',
  VOTER_ID: 'Voter ID',
  DRIVER_LICENSE: "Driver's licence",
} as const;

export const PAYMENT_METHODS = {
  MOBILE_MONEY: 'Mobile money',
  CASH: 'Cash',
  BANK_TRANSFER: 'Bank transfer',
  CARD: 'Card',
} as const;

/** What a payment is for */
export const PAYMENT_TYPES = {
  RENT: 'Rent',
  DEPOSIT: 'Deposit',
  UTILITY: 'Bills (water, light)',
  MAINTENANCE: 'Repairs',
} as const;
