/** What a rent payment does to what is owed. In pesewas, so sums are exact */

const toMinor = (amount: string | number) => Math.round(Number(amount) * 100);

/** "1500", "1,500" or "1500.50" as a number; null if it isn't clearly an amount */
export function parseAmount(typed: string): number | null {
  const text = typed.trim();
  // Commas only where thousands go: "1,50" could mean two different amounts
  if (!/^(\d{1,9}|\d{1,3}(,\d{3}){1,2})(\.\d{1,2})?$/.test(text)) return null;
  const value = Number(text.replace(/,/g, ''));
  return value > 0 ? value : null;
}

export function afterPaying(
  balance: { dueNow: string; periods: { outstanding: string }[] },
  amount: number,
) {
  const paying = toMinor(amount);
  const due = toMinor(balance.dueNow);
  const left = balance.periods.reduce((n, p) => n + toMinor(p.outstanding), 0);
  return {
    /** Rent already due that is still unpaid afterwards */
    stillOwed: Math.max(0, due - paying) / 100,
    /** Goes towards rent that isn't due yet */
    ahead: Math.max(0, Math.min(paying, left) - due) / 100,
    /** More than all the rent left on the lease: probably a typing mistake */
    tooMuch: Math.max(0, paying - left) / 100,
  };
}
