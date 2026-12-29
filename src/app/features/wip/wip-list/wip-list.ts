import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { WipStore } from '../wip-store';
import { WipFilters, WipQuery, SortDirection } from '../../../shared/models/paging';
import { TimeEntry, TimeEntryStatus } from '../../../shared/models/time-entry';
import { toIsoDate } from '../../../shared/utils/date';

@Component({
  selector: 'app-wip-list',
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
  ],
  providers: [WipStore, provideNativeDateAdapter()],
  templateUrl: './wip-list.html',
  styleUrl: './wip-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WipList {
  protected readonly store = inject(WipStore);
  private readonly fb = inject(FormBuilder);

  readonly columns = ['date', 'matterId', 'timekeeperId', 'hours', 'status'];
  readonly trackById = (_: number, e: TimeEntry) => e.id;

  readonly filterForm = this.fb.nonNullable.group({
    status: ['' as TimeEntryStatus | ''],
    from: [null as Date | null],
    to: [null as Date | null],
  });

  constructor() {
    this.filterForm.valueChanges.pipe(takeUntilDestroyed()).subscribe((v) => {
      const filters: WipFilters = {};
      if (v.status) filters.status = v.status;
      if (v.from) filters.from = toIsoDate(v.from);
      if (v.to) filters.to = toIsoDate(v.to);
      this.store.setFilters(filters);
    });
  }

  onPage(e: PageEvent): void {
    this.store.patch({ page: e.pageIndex, size: e.pageSize });
  }

  onSort(sort: Sort): void {
    const dir: SortDirection = sort.direction === 'asc' ? 'asc' : 'desc';
    this.store.setSort(sort.active as WipQuery['sort'], dir);
  }
}
