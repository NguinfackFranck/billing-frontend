import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function notFutureDate(control: AbstractControl): ValidationErrors | null {
  const value: unknown = control.value;
  if (!value) {
    return null;
  }

  let selected: Date;
  if (value instanceof Date) {
    selected = value;
  } else if (typeof value === 'string') {
    // date-only strings ("2026-12-16") parse as UTC; append a time to force local parsing
    selected = value.length === 10 ? new Date(value + 'T00:00:00') : new Date(value);
  } else {
    return { invalidDate: true };
  }

  if (isNaN(selected.getTime())) {
    return { invalidDate: true };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return selected > today ? { notFutureDate: true } : null;
}
export function hoursStep(step: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // Empty is not this validator's job: Validators.required handles it.
    if (value === null || value === undefined || value === '') {
      return null;
    }

    // Count how many slices fit in the value.
    const slices = value / step;

    // Floating point: 0.3 / 0.1 = 2.9999999999999996, so compare to the nearest whole number.
    const isWholeNumberOfSlices = Math.abs(slices - Math.round(slices)) < 1e-9;

    return isWholeNumberOfSlices ? null : { hoursStep: true };
  };
}
