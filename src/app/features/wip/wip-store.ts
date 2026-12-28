import { inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { isEqual } from 'lodash-es';
import {
  BehaviorSubject, catchError, combineLatest, debounceTime,
  distinctUntilChanged, finalize, map, of, switchMap, tap,
} from 'rxjs';
import { TimeEntryService } from '../../core/api/time-entry.service';
import { PagedResult, WipFilters, WipQuery } from '../../shared/models/paging';
import { TimeEntry } from '../../shared/models/time-entry';

const DEFAULT_QUERY: Readonly<WipQuery> = {
  page: 0,
  size: 20,
  sort: 'date',
  dir: 'desc',
  filters: {},
};

@Injectable() // provided by the WIP list component: one fresh store per page visit
export class WipStore {
  private readonly api = inject(TimeEntryService);

  // 1. STATE: the current query (always has a value)
  private readonly query$ = new BehaviorSubject<WipQuery>(DEFAULT_QUERY);
  private readonly refresh$ = new BehaviorSubject<void>(undefined);

  // 2. UI STATE as signals
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // 3. READ ACCESS for components
  readonly query = toSignal(this.query$, { requireSync: true });

  // 4. THE PIPELINE: query changes -> API -> page of results
  readonly page = toSignal(
    combineLatest([
      this.query$.pipe(debounceTime(300), distinctUntilChanged(isEqual)),
      this.refresh$,
    ]).pipe(
      map(([query]) => query),
      tap(() => {
        this.loading.set(true);
        this.error.set(null);
      }),
      switchMap((query) =>
        this.api.getWip(query).pipe(
          catchError(() => {
            this.error.set('Could not load entries');
            return of(null);
          }),
          finalize(() => this.loading.set(false)),
        ),
      ),
    ),
    { initialValue: null as PagedResult<TimeEntry> | null },
  );

  // 5. WRITE ACCESS
  /** Generic change: paginator and sort header use this. */
  patch(partial: Partial<WipQuery>): void {
    this.query$.next({ ...this.query$.value, ...partial });
  }

  /** Business rule: changing filters always returns to the first page. */
  setFilters(filters: WipFilters): void {
    this.patch({ filters, page: 0 });
  }

  /** Reload with the same query (after a bulk approve or write-down). */
  refresh(): void {
    this.refresh$.next();
  }
}