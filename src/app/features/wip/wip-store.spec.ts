
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { TimeEntryService } from '../../core/api/time-entry.service';
import { PagedResult } from '../../shared/models/paging';
import { TimeEntry } from '../../shared/models/time-entry';
import { WipStore } from './wip-store'; 

const fakeEntry: TimeEntry = {
  id: 'te-1',
  matterId: 'm-100',
  timekeeperId: 'u-7',
  date: '2026-12-15',
  hours: 1.5,
  description: 'Reviewed lease agreement and drafted summary',
  status: 'Draft',
};

const fakePage: PagedResult<TimeEntry> = {
  items: [fakeEntry],
  total: 1,
  page: 0,
  size: 20,
};

describe('WipStore', () => {
  let store: WipStore;
  let fakeApi: { getWip: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    vi.useFakeTimers();

    fakeApi = { getWip: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        WipStore,
        { provide: TimeEntryService, useValue: fakeApi },
      ],
    });

    store = TestBed.inject(WipStore);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  

  it('loads the first page with the default query after the debounce', () => {
    fakeApi.getWip.mockReturnValue(of(fakePage));

    
    expect(fakeApi.getWip).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);
    TestBed.tick();                       

    expect(fakeApi.getWip).toHaveBeenCalledTimes(1);
    expect(fakeApi.getWip).toHaveBeenCalledWith({
      page: 0,
      size: 20,
      sort: 'date',
      dir: 'desc',
      filters: {},
    });
    expect(store.page()).toEqual(fakePage);
  });

  

  it('debounces rapid query changes into one call', () => {
    fakeApi.getWip.mockReturnValue(of(fakePage));

    // settle the initial load
    vi.advanceTimersByTime(300);
    TestBed.tick();
    expect(fakeApi.getWip).toHaveBeenCalledTimes(1);
    fakeApi.getWip.mockClear();


    store.patch({ page: 1 });
    store.patch({ page: 1 });
    store.patch({ page: 1 });

    vi.advanceTimersByTime(300);
    TestBed.tick();

    expect(fakeApi.getWip).toHaveBeenCalledTimes(1);
    expect(fakeApi.getWip).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1 }),
    );
  });

  it('does not refetch when the query content is unchanged', () => {
    fakeApi.getWip.mockReturnValue(of(fakePage));

    vi.advanceTimersByTime(300);
    TestBed.tick();
    fakeApi.getWip.mockClear();


    store.patch({ page: 0 });

    vi.advanceTimersByTime(300);
    TestBed.tick();

    expect(fakeApi.getWip).not.toHaveBeenCalled();
  });



  it('setFilters resets the page to 0', () => {
    fakeApi.getWip.mockReturnValue(of(fakePage));

    vi.advanceTimersByTime(300);
    TestBed.tick();

    store.patch({ page: 3 });
    vi.advanceTimersByTime(300);
    TestBed.tick();

    store.setFilters({ status: 'Draft' });

    expect(store.query().page).toBe(0);
    expect(store.query().filters).toEqual({ status: 'Draft' });
  });

  

  it('sets error and clears loading when the request fails', () => {
    fakeApi.getWip.mockReturnValue(
      throwError(() => new Error('server down')),
    );

    vi.advanceTimersByTime(300);
    TestBed.tick();

    expect(store.error()).toBe('Could not load entries');
    expect(store.loading()).toBe(false);
    expect(store.page()).toBeNull();
  });



  it('refresh re-fetches with the current query', () => {
    fakeApi.getWip.mockReturnValue(of(fakePage));

    vi.advanceTimersByTime(300);
    TestBed.tick();
    expect(fakeApi.getWip).toHaveBeenCalledTimes(1);
    fakeApi.getWip.mockClear();

    store.refresh();
    TestBed.tick();

    expect(fakeApi.getWip).toHaveBeenCalledTimes(1);
    expect(fakeApi.getWip).toHaveBeenCalledWith({
      page: 0,
      size: 20,
      sort: 'date',
      dir: 'desc',
      filters: {},
    });
  });
});