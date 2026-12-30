import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WritableSignal, signal } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { PageEvent } from '@angular/material/paginator';
import { WipList } from './wip-list';
import { WipStore } from '../wip-store';
import { PagedResult, WipQuery } from '../../../shared/models/paging';
import { TimeEntry } from '../../../shared/models/time-entry';
import { TimeEntryService } from '../../../core/api/time-entry.service';
import { MatDialog } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';

describe('WipList', () => {
  let fixture: ComponentFixture<WipList>;
  let component: WipList;

  // keep references to the signals so tests can .set() them
  let pageSignal: WritableSignal<PagedResult<TimeEntry> | null>;
  let querySignal: WritableSignal<WipQuery>;
  let loadingSignal: WritableSignal<boolean>;
  let errorSignal: WritableSignal<string | null>;
  let fakeApi: { bulkApprove: ReturnType<typeof vi.fn>; bulkWriteDown: ReturnType<typeof vi.fn> };
  let fakeDialog: { open: ReturnType<typeof vi.fn> };

  let fakeStore: {
    page: typeof pageSignal; // signal — callable AND .set-able
    query: typeof querySignal;
    loading: typeof loadingSignal;
    error: typeof errorSignal;
    patch: ReturnType<typeof vi.fn>;
    setFilters: ReturnType<typeof vi.fn>;
    setSort: ReturnType<typeof vi.fn>;
    refresh: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    pageSignal = signal<PagedResult<TimeEntry> | null>(null);
    querySignal = signal<WipQuery>({
      page: 0,
      size: 20,
      sort: 'date',
      dir: 'desc',
      filters: {},
    });
    loadingSignal = signal(false);
    errorSignal = signal<string | null>(null);

    fakeStore = {
      page: pageSignal,
      query: querySignal,
      loading: loadingSignal,
      error: errorSignal,
      patch: vi.fn(),
      setFilters: vi.fn(),
      setSort: vi.fn(),
      refresh: vi.fn(),
    };
    fakeApi = { bulkApprove: vi.fn(), bulkWriteDown: vi.fn() };
    fakeDialog = { open: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [WipList],
      providers: [{ provide: TimeEntryService, useValue: fakeApi }],
    })
      .overrideComponent(WipList, {
        set: {
          providers: [
            { provide: WipStore, useValue: fakeStore },
            provideNativeDateAdapter(),
            { provide: MatDialog, useValue: fakeDialog },
          ],
        },
      })
      .compileComponents();
    fixture = TestBed.createComponent(WipList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('onPage patches page and size', () => {
    const event: PageEvent = { pageIndex: 2, previousPageIndex: 0, pageSize: 50, length: 100 };
    component.onPage(event);

    expect(fakeStore.patch).toHaveBeenCalledWith({ page: 2, size: 50 });
  });

  it('onSort patches sort and direction', () => {
    component.onSort({ active: 'hours', direction: 'asc' });

    expect(fakeStore.setSort).toHaveBeenCalledWith('hours', 'asc');
  });

  it('setting the status control calls setFilters with the status', () => {
    component.filterForm.controls.status.setValue('Draft');

    expect(fakeStore.setFilters).toHaveBeenCalledWith({ status: 'Draft' });
  });

  it('clearing the status control calls setFilters with an empty object', () => {
    component.filterForm.controls.status.setValue('Draft');
    fakeStore.setFilters.mockClear();

    component.filterForm.controls.status.setValue('');

    expect(fakeStore.setFilters).toHaveBeenCalledWith({});
  });
  const entry = {
    id: 'te-1',
    matterId: 'm',
    timekeeperId: 'u',
    date: '2026-12-15',
    hours: 1,
    description: 'x',
    status: 'Draft',
  } as TimeEntry;

  it('approve sends the selected ids, refreshes and clears the selection', () => {
    fakeApi.bulkApprove.mockReturnValue(of({ succeeded: 1, failed: [] }));
    component.selection.select(entry);

    component.approve();

    expect(fakeApi.bulkApprove).toHaveBeenCalledWith({ ids: ['te-1'] });
    expect(fakeStore.refresh).toHaveBeenCalled();
    expect(component.selection.isEmpty()).toBe(true);
  });

  it('approve does nothing when nothing is selected', () => {
    component.approve();
    expect(fakeApi.bulkApprove).not.toHaveBeenCalled();
  });

  it('write-down calls the API only when the dialog returns a reason', () => {
    fakeApi.bulkWriteDown.mockReturnValue(of({ succeeded: 1, failed: [] }));
    fakeDialog.open.mockReturnValue({ afterClosed: () => of('Not billable') });
    component.selection.select(entry);

    component.writeDown();

    expect(fakeApi.bulkWriteDown).toHaveBeenCalledWith({ ids: ['te-1'], reason: 'Not billable' });
  });

  it('write-down does nothing when the dialog is cancelled', () => {
    fakeDialog.open.mockReturnValue({ afterClosed: () => of(undefined) });
    component.selection.select(entry);

    component.writeDown();

    expect(fakeApi.bulkWriteDown).not.toHaveBeenCalled();
  });

  it('keeps the selection and shows an error when approve fails', () => {
    fakeApi.bulkApprove.mockReturnValue(throwError(() => new Error('x')));
    component.selection.select(entry);

    component.approve();

    expect(component.selection.isEmpty()).toBe(false);
    expect(component.actionError()).toBe('The action failed. Your selection was kept.');
    expect(component.actionInProgress()).toBe(false);
  });
});
