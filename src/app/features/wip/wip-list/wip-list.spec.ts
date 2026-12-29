import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WritableSignal, signal } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { PageEvent } from '@angular/material/paginator';
import { WipList } from './wip-list';
import { WipStore } from '../wip-store';
import { PagedResult, WipQuery } from '../../../shared/models/paging';
import { TimeEntry } from '../../../shared/models/time-entry';

describe('WipList', () => {
  let fixture: ComponentFixture<WipList>;
  let component: WipList;

  // keep references to the signals so tests can .set() them
  let pageSignal: WritableSignal<PagedResult<TimeEntry> | null>;
  let querySignal: WritableSignal<WipQuery>;
  let loadingSignal: WritableSignal<boolean>;
  let errorSignal: WritableSignal<string | null>;

  let fakeStore: {
    page: typeof pageSignal; // signal — callable AND .set-able
    query: typeof querySignal;
    loading: typeof loadingSignal;
    error: typeof errorSignal;
    patch: ReturnType<typeof vi.fn>;
    setFilters: ReturnType<typeof vi.fn>;
    setSort: ReturnType<typeof vi.fn>;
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
    };

    await TestBed.configureTestingModule({
      imports: [WipList],
    })
      .overrideComponent(WipList, {
        set: {
          providers: [{ provide: WipStore, useValue: fakeStore }, provideNativeDateAdapter()],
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
});
