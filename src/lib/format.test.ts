import { describe, expect, it } from 'vitest';
import { formatCost, formatDate, formatScore, formatTokens } from './format';

describe('formatCost', () => {
  it('uses four decimals when the cost is below one dollar', () => {
    expect(formatCost(0.0123)).toBe('$0.0123');
    expect(formatCost(0)).toBe('$0.0000');
    expect(formatCost(0.99994)).toBe('$0.9999');
  });

  it('uses two decimals and a thousands separator from one dollar', () => {
    expect(formatCost(1)).toBe('$1.00');
    expect(formatCost(12.345)).toBe('$12.35');
    expect(formatCost(1234.5)).toBe('$1,234.50');
  });
});

describe('formatTokens', () => {
  it('adds thousands separators', () => {
    expect(formatTokens(0)).toBe('0');
    expect(formatTokens(999)).toBe('999');
    expect(formatTokens(182400)).toBe('182,400');
    expect(formatTokens(1234567)).toBe('1,234,567');
  });
});

describe('formatDate', () => {
  it('writes day, month name, year and a padded 24-hour time', () => {
    expect(formatDate(new Date(2026, 11, 3, 14, 5).toISOString())).toBe('3 Dec 2026, 14:05');
    expect(formatDate(new Date(2026, 0, 12, 9, 7).toISOString())).toBe('12 Jan 2026, 09:07');
  });

  it('returns the input when it is not a date', () => {
    expect(formatDate('not a date')).toBe('not a date');
  });
});

describe('formatScore', () => {
  it('rounds to three decimals and drops trailing zeros', () => {
    expect(formatScore(0.83333)).toBe('0.833');
    expect(formatScore(0.5)).toBe('0.5');
  });
});
