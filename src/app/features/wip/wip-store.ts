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
      // switchMap((query) => of(fakePage(query)).pipe(delay(400),finalize(() => this.loading.set(false))),)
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
// TEMP
// function fakePage(q: WipQuery): PagedResult<TimeEntry> {
//   const all: TimeEntry[] = Array.from({ length: 87 }, (_, i) => ({
//     id: `te-${i}`,
//     matterId: i % 2 ? 'm-100' : 'm-101',
//     timekeeperId: 'u-7',
//     date: `2026-12-${String((i % 28) + 1).padStart(2, '0')}`,
//     hours: ((i % 8) + 1) / 2,
//     description: `Entry ${i}`,
//     status: (['Draft', 'Submitted', 'Approved'] as const)[i % 3],
//   }));
//   const filtered = q.filters.status ? all.filter((e) => e.status === q.filters.status) : all;
//   const start = q.page * q.size;
//   return { items: filtered.slice(start, start + q.size), total: filtered.length, page: q.page, size: q.size };
// }
