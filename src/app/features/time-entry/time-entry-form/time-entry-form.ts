import { Component, inject } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TimeEntryService } from '../../../core/api/time-entry.service';
import { notFutureDate } from '../../../shared/utils/validators';
import { CreateTimeEntryRequest, TimeEntry } from '../../../shared/models/time-entry';
import { signal } from '@angular/core';
import { MIN_HOURS, MAX_HOURS, HOURS_STEP } from '../../../shared/utils/billing-rules';
import { hoursStep } from '../../../shared/utils/validators';
import { provideNativeDateAdapter } from '@angular/material/core';
import { toIsoDate } from '../../../shared/utils/date';
import { toSignal } from '@angular/core/rxjs-interop';
import { QualityBadge } from '../../../shared/ui/quality-badge/quality-badge';
import {
  debounceTime,
  map,
  distinctUntilChanged,
  filter,
  switchMap,
  catchError,
  of,
  tap,
  finalize,
} from 'rxjs';

@Component({
  selector: 'app-time-entry-form',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatSelectModule,
    MatButtonModule,
    QualityBadge,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './time-entry-form.html',
  styleUrl: './time-entry-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimeEntryForm {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(TimeEntryService);

  // TEMPORARY: replace with a real matters endpoint later
  readonly matters = [
    { id: 'm-100', name: 'Acme Lease Review' },
    { id: 'm-101', name: 'Globex Merger' },
  ];

  readonly form = this.fb.nonNullable.group({
    matterId: ['', Validators.required],
    date: [new Date(), [Validators.required, notFutureDate]],
    hours: [
      MIN_HOURS,
      [
        Validators.required,
        Validators.min(MIN_HOURS),
        Validators.max(MAX_HOURS),
        hoursStep(HOURS_STEP),
      ],
    ],
    description: ['', [Validators.required, Validators.minLength(20)]],
  });

  readonly saved = signal<TimeEntry | null>(null);
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly loadingQuality = signal(false);
  readonly quality = toSignal(
    this.form.controls.description.valueChanges.pipe(
      debounceTime(600),
      map((text) => text.trim()),
      distinctUntilChanged(),
      filter((text) => text.length >= 15),
      tap(() => this.loadingQuality.set(true)),
      switchMap((text) =>
        this.api.checkQuality({ description: text }).pipe(
          catchError(() => of(null)),
          finalize(() => this.loadingQuality.set(false)),
        ),
      ),
    ),
    { initialValue: null }, // ✅ required so the signal always has a value
  );

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage.set(null);
    this.saved.set(null);
    const v = this.form.getRawValue();
    const req: CreateTimeEntryRequest = {
      matterId: v.matterId,
      date: toIsoDate(v.date),
      hours: v.hours,
      description: v.description,
    };
    this.submitting.set(true);
    this.api.create(req).subscribe({
      next: (entry) => {
        this.saved.set(entry);
        this.submitting.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not save the entry');
        this.submitting.set(false);
      },
    });
  }
  useRewrite(text: string) {
    this.form.controls.description.setValue(text);
  }
}
