import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatMoney,
  leaseEnd,
  plural,
  sentenceCase,
  shorten,
} from './format';

describe('format', () => {
  it('money', () => {
    expect(formatMoney('1500.00', 'GHS')).toBe('GH₵ 1,500');
    expect(formatMoney('1500.5', 'GHS')).toBe('GH₵ 1,500.50');
    expect(formatMoney(20, 'USD')).toBe('USD 20');
    expect(formatMoney('0.00', 'GHS')).toBe('GH₵ 0');
    expect(formatMoney(null, 'GHS')).toBe('Not set');
  });

  it('dates and words', () => {
    expect(formatDate('2027-01-05T12:00:00Z')).toBe('5 Jan 2027');
    expect(formatDate(null)).toBe('Not set');
    expect(sentenceCase('IN_PROGRESS')).toBe('In progress');
    expect(plural(1, 'property', 'properties')).toBe('1 property');
    expect(plural(0, 'unit')).toBe('0 units');
  });
});

describe('shorten', () => {
  it('keeps the first line, cut at a word', () => {
    expect(shorten('Tap leaks', 20)).toBe('Tap leaks');
    expect(shorten('Tap leaks\nsince Monday', 20)).toBe('Tap leaks');
    expect(shorten('The kitchen tap is leaking', 20)).toBe(
      'The kitchen tap is...',
    );
    expect(shorten('x'.repeat(30), 10)).toBe(`${'x'.repeat(10)}...`);
  });
});

describe('leaseEnd', () => {
  it('ends the day before the same date', () => {
    expect(leaseEnd('2027-01-01', 12)).toBe('2027-12-31');
    expect(leaseEnd('2026-12-18', 6)).toBe('2027-06-17');
  });
  it('does not spill past a short month', () => {
    expect(leaseEnd('2027-01-31', 1)).toBe('2027-02-28');
    expect(leaseEnd('2027-08-31', 6)).toBe('2028-02-29');
  });
});
