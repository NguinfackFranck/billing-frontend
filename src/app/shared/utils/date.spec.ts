import { describe, it, expect } from 'vitest';
import { toIsoDate } from './date';
describe('toIsoDate', () => {
  it('pads month and day', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
