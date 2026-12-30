import { Component, ChangeDetectionStrategy, inject, signal, effect } from '@angular/core';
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
import { SelectionModel } from '@angular/cdk/collections';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { finalize, Observable } from 'rxjs';
import { WipStore } from '../wip-store';
import { WipFilters, WipQuery, SortDirection } from '../../../shared/models/paging';
import { TimeEntry, TimeEntryStatus } from '../../../shared/models/time-entry';
import { toIsoDate } from '../../../shared/utils/date';
import { TimeEntryService } from '../../../core/api/time-entry.service';
import { BulkActionResult } from '../../../shared/models/billing';
import { ReasonDialog, ReasonDialogData } from '../../../shared/ui/reason-dialog/reason-dialog';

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
    MatCheckboxModule,
  ],
  providers: [WipStore, provideNativeDateAdapter()],
  templateUrl: './wip-list.html',
  styleUrl: './wip-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WipList {
  protected readonly store = inject(WipStore);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(TimeEntryService);
  private readonly dialog = inject(MatDialog);

  protected readonly selectedCount = signal(0);
  readonly actionInProgress = signal(false);
  protected readonly actionMessage = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);

  readonly columns = ['select', 'date', 'matterId', 'timekeeperId', 'hours', 'status'];
  readonly trackById = (_: number, e: TimeEntry) => e.id;

  readonly filterForm = this.fb.nonNullable.group({
    status: ['' as TimeEntryStatus | ''],
    from: [null as Date | null],
    to: [null as Date | null],
  });

  readonly selection = new SelectionModel<TimeEntry>(true, []);

  constructor() {
    this.filterForm.valueChanges.pipe(takeUntilDestroyed()).subscribe((v) => {
      const filters: WipFilters = {};
      if (v.status) filters.status = v.status;
      if (v.from) filters.from = toIsoDate(v.from);
      if (v.to) filters.to = toIsoDate(v.to);
      this.store.setFilters(filters);
    });

    this.selection.changed
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.selectedCount.set(this.selection.selected.length));

    effect(() => {
      this.store.query(); // track the query
      this.selection.clear();
    });
  }

  approve(): void {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    this.runAction(this.api.bulkApprove({ ids }), 'approved');
  }

  writeDown(): void {
    const ids = this.selectedIds();
    if (ids.length === 0) return;

    this.dialog
      .open<ReasonDialog, ReasonDialogData, string>(ReasonDialog, {
        data: {
          title: 'Write down entries',
          message: `You are about to write down ${ids.length} entr${ids.length === 1 ? 'y' : 'ies'}.`,
          confirmLabel: 'Write down',
        },
      })
      .afterClosed()
      .subscribe((reason) => {
        if (reason) {
          this.runAction(this.api.bulkWriteDown({ ids, reason }), 'written down');
        }
      });
  }

  private selectedIds(): string[] {
    return this.selection.selected.map((e) => e.id);
  }

  private runAction(action$: Observable<BulkActionResult>, verb: string): void {
    this.actionInProgress.set(true);
    this.actionMessage.set(null);
    this.actionError.set(null);

    action$.pipe(finalize(() => this.actionInProgress.set(false))).subscribe({
      next: (result) => {
        this.selection.clear();
        this.store.refresh();
        this.actionMessage.set(
          result.failed.length
            ? `${result.succeeded} ${verb}, ${result.failed.length} failed.`
            : `${result.succeeded} entries ${verb}.`,
        );
      },
      error: () => this.actionError.set('The action failed. Your selection was kept.'),
    });
  }

  allSelected(): boolean {
    const pageItems = this.store.page()?.items ?? [];
    return pageItems.length > 0 && this.selection.selected.length === pageItems.length;
  }

  toggleAll(): void {
    const pageItems = this.store.page()?.items ?? [];
    if (this.allSelected()) {
      this.selection.clear();
    } else {
      this.selection.select(...pageItems);
    }
  }

  onPage(e: PageEvent): void {
    this.store.patch({ page: e.pageIndex, size: e.pageSize });
  }

  onSort(sort: Sort): void {
    const dir: SortDirection = sort.direction === 'asc' ? 'asc' : 'desc';
    this.store.setSort(sort.active as WipQuery['sort'], dir);
  }
}
