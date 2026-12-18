import { notFutureDate, hoursStep } from './validators';
import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { toIsoDate } from './date';

describe('notFutureDate validator', () => {
  it('should return null for a past date', () => {
    const control = new FormControl(new Date(2020, 6, 15));
    expect(notFutureDate(control)).toBeNull();
  });

  it('should return null for today', () => {
    const today = toIsoDate(new Date()); // "2026-12-16"
    const control = new FormControl(today);
    expect(notFutureDate(control)).toBeNull();
  });

  it('should return an error object for a future date', () => {
    const control = new FormControl(new Date(2999, 0, 1));
    const result = notFutureDate(control);

    expect(result).not.toBeNull();
    expect(result?.['notFutureDate']).toBeTruthy(); // use ?. like Optional
  });

  it('should return null when the field is empty', () => {
    const control = new FormControl('');
    expect(notFutureDate(control)).toBeNull();
  });

  it('should return an error for a completely invalid date string', () => {
    const control = new FormControl('not-a-date');
    expect(notFutureDate(control)).not.toBeNull();
  });
});
describe('hoursStep', () => {
  it('accepts a whole number of slices (1.5h with 0.5 slices = 3)', () => {
    expect(hoursStep(0.5)(new FormControl(1.5))).toBeNull();
  });

  it('rejects a partial slice (1.25h with 0.5 slices = 2.5)', () => {
    expect(hoursStep(0.5)(new FormControl(1.25))).toEqual({ hoursStep: true });
  });

  it('accepts 0.3h with 0.1 slices despite floating point error', () => {
    expect(hoursStep(0.1)(new FormControl(0.3))).toBeNull();
  });

  it('rejects 0.35h with 0.1 slices', () => {
    expect(hoursStep(0.1)(new FormControl(0.35))).not.toBeNull();
  });

  it('ignores empty values (required handles those)', () => {
    expect(hoursStep(0.1)(new FormControl(null))).toBeNull();
    expect(hoursStep(0.1)(new FormControl(''))).toBeNull();
  });

  it('does not judge 0 or negatives (min/max validators do)', () => {
    expect(hoursStep(0.1)(new FormControl(0))).toBeNull();
    expect(hoursStep(0.1)(new FormControl(-0.5))).toBeNull();
  });
});
