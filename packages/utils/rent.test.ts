import { describe, expect, it } from 'vitest';
import { afterPaying, parseAmount } from './rent';

describe('parseAmount', () => {
  it('reads amounts the way people type them', () => {
    expect(parseAmount('1500')).toBe(1500);
    expect(parseAmount(' 1,500.50 ')).toBe(1500.5);
    expect(parseAmount('12,000,000')).toBe(12_000_000);
  });
  it('refuses what is unclear or nothing', () => {
    for (const bad of ['', '0', '-5', '1,50', '1.500,00', '10.005', 'abc'])
      expect(parseAmount(bad)).toBeNull();
  });
});

describe('afterPaying', () => {
  // Two periods due, one of them part paid; one still to come
  const balance = {
    dueNow: '1500.10',
    periods: [
      { outstanding: '0.00' },
      { outstanding: '500.10' },
      { outstanding: '1000.00' },
      { outstanding: '1000.00' },
    ],
  };
  it.each([
    ['part of what is owed', 1500, { stillOwed: 0.1, ahead: 0, tooMuch: 0 }],
    ['exactly what is owed', 1500.1, { stillOwed: 0, ahead: 0, tooMuch: 0 }],
    ['some for later rent', 2000.1, { stillOwed: 0, ahead: 500, tooMuch: 0 }],
    [
      'more than the whole lease',
      15000,
      { stillOwed: 0, ahead: 1000, tooMuch: 12499.9 },
    ],
  ])('%s', (_name, amount, expected) => {
    expect(afterPaying(balance, amount)).toEqual(expected);
  });
});
