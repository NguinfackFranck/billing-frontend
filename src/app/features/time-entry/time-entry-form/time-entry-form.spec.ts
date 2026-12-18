import { TestBed, ComponentFixture } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { TimeEntryForm } from './time-entry-form';
import { TimeEntryService } from '../../../core/api/time-entry.service';
import { TimeEntry } from '../../../shared/models/time-entry';

describe('TimeEntryForm', () => {
  let fixture: ComponentFixture<TimeEntryForm>;
  let component: TimeEntryForm;
  let fakeService: { create: ReturnType<typeof vi.fn> };

  const fakeEntry: TimeEntry = {
    id: 'a1b2c3',
    matterId: 'm-100',
    timekeeperId: 'u-7',
    date: '2026-12-15',
    hours: 1.5,
    description: 'Reviewed lease agreement and drafted summary',
    status: 'Draft',
    resolvedRate: 250,
    resolutionSource: 'Matter',
    qualityScore: 88,
    suggestedRewrites: [],
  };

  const validValues = {
    matterId: 'm-100',
    date: new Date(2026, 11, 15),
    hours: 1.5,
    description: 'Reviewed lease agreement and drafted summary',
  };

  beforeEach(async () => {
    fakeService = { create: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [TimeEntryForm],
      providers: [{ provide: TimeEntryService, useValue: fakeService }],
    }).compileComponents();

    fixture = TestBed.createComponent(TimeEntryForm);
    component = fixture.componentInstance;
  });

  it('does not call the service when the form is invalid, and marks fields touched', () => {
    component.submit();

    expect(fakeService.create).not.toHaveBeenCalled();
    expect(component.form.controls.matterId.touched).toBe(true);
    expect(component.form.controls.description.touched).toBe(true);
  });

  it('sends the date as a yyyy-MM-dd string and stores the saved entry', () => {
    fakeService.create.mockReturnValue(of(fakeEntry));
    component.form.patchValue(validValues);

    component.submit();

    expect(fakeService.create).toHaveBeenCalledWith({
      matterId: 'm-100',
      date: '2026-12-15',
      hours: 1.5,
      description: 'Reviewed lease agreement and drafted summary',
    });
    expect(component.saved()).toEqual(fakeEntry);
    expect(component.errorMessage()).toBeNull();
    expect(component.submitting()).toBe(false);
  });

  it('shows an error message and re-enables the button when the save fails', () => {
    fakeService.create.mockReturnValue(throwError(() => new Error('server down')));
    component.form.patchValue(validValues);

    component.submit();

    expect(component.errorMessage()).toBe('Could not save the entry');
    expect(component.saved()).toBeNull();
    expect(component.submitting()).toBe(false);
  });

  it('clears the previous success message at the start of a new attempt', () => {
    fakeService.create.mockReturnValue(of(fakeEntry));
    component.form.patchValue(validValues);
    component.submit();
    expect(component.saved()).not.toBeNull();

    fakeService.create.mockReturnValue(throwError(() => new Error('fail')));
    component.submit();

    expect(component.saved()).toBeNull();
    expect(component.errorMessage()).toBe('Could not save the entry');
  });
});
