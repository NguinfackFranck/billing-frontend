import { notFutureDate } from './validators'
import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { toIsoDate } from './date';

describe('notFutureDate validator', () => {

  it('should return null for a past date', () => {
    const control = new FormControl(new Date(2020,6,15));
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