import { inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { isEqual } from 'lodash-es';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  finalize,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { TimeEntryService } from '../../core/api/time-entry.service';
import { PagedResult, SortDirection, WipFilters, WipQuery } from '../../shared/models/paging';
import { TimeEntry } from '../../shared/models/time-entry';

const DEFAULT_QUERY: Readonly<WipQuery> = {
  page: 0,
  size: 20,
  sort: 'date',
  dir: 'desc',
  filters: {},
};

@Injectable()
export class WipStore {
  private readonly api = inject(TimeEntryService);

  private readonly query$ = new BehaviorSubject<WipQuery>(DEFAULT_QUERY);
  private readonly refresh$ = new BehaviorSubject<void>(undefined);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly query = toSignal(this.query$, { requireSync: true });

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

  patch(partial: Partial<WipQuery>): void {
    this.query$.next({ ...this.query$.value, ...partial });
  }

  setFilters(filters: WipFilters): void {
    this.patch({ filters, page: 0 });
  }

  refresh(): void {
    this.refresh$.next();
  }

  setSort(sort: WipQuery['sort'], dir: SortDirection): void {
    this.patch({ sort, dir, page: 0 });
  }
}
