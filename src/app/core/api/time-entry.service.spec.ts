import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TimeEntryService } from './time-entry.service';
import {
  CreateTimeEntryRequest,
  TimeEntry,
  UpdateTimeEntryRequest,
  checkQualityRequest,
} from '../../shared/models/time-entry';
import { environment } from '../../../environments/environment';
import { ValidationResponse } from '../../shared/models/quality';
import { PagedResult, WipQuery } from '../../shared/models/paging';

describe('TimeEntryService', () => {
  let service: TimeEntryService;
  let httpMock: HttpTestingController;
  const url = `${environment.apiUrl}/time-entries`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TimeEntryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('POSTs the request and returns the created entry', () => {
    const req: CreateTimeEntryRequest = {
      matterId: 'm-100',
      date: '2026-12-15',
      hours: 1.5,
      description: 'Reviewed lease agreement and drafted summary',
    };
    const fakeResponse: TimeEntry = {
      ...req,
      id: 'a1b2c3',
      timekeeperId: 'u-7',
      status: 'Draft',
      resolvedRate: 250,
      resolutionSource: 'Matter',
      qualityScore: 88,
      suggestedRewrites: [],
    };

    let result: TimeEntry | undefined;
    service.create(req).subscribe((entry) => (result = entry));

    const call = httpMock.expectOne(url);
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toEqual(req);

    call.flush(fakeResponse);
    expect(result).toEqual(fakeResponse);
  });
  it('GETs an entry by id and returns it', () => {
    const fakeResponse: TimeEntry = {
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

    let result: TimeEntry | undefined;
    service.getById('a1b2c3').subscribe((entry) => (result = entry));

    const call = httpMock.expectOne(`${url}/a1b2c3`);
    expect(call.request.method).toBe('GET');
    expect(call.request.body).toBeNull();

    call.flush(fakeResponse);
    expect(result).toEqual(fakeResponse);
  });
  // it('GETs all entries and returns the list', () => {
  //   const fakeResponse: TimeEntry[] = [
  //     {
  //       id: 'a1b2c3',
  //       matterId: 'm-100',
  //       timekeeperId: 'u-7',
  //       date: '2026-12-15',
  //       hours: 1.5,
  //       description: 'Reviewed lease agreement and drafted summary',
  //       status: 'Draft',
  //       resolvedRate: 250,
  //       resolutionSource: 'MatterDefault',
  //       qualityScore: 88,
  //       suggestedRewrites: [],
  //     },
  //     {
  //       id: 'd4e5f6',
  //       matterId: 'm-101',
  //       timekeeperId: 'u-7',
  //       date: '2026-12-16',
  //       hours: 2.0,
  //       description: 'Attended client meeting and took notes',
  //       status: 'Submitted',
  //       resolvedRate: 250,
  //       resolutionSource: 'MatterDefault',
  //       qualityScore: 90,
  //       suggestedRewrites: [],
  //     },
  //   ];

  //   let result: TimeEntry[] | undefined;
  //   service.getAll().subscribe((entries) => (result = entries));

  //   const call = httpMock.expectOne(url);
  //   expect(call.request.method).toBe('GET');
  //   expect(call.request.body).toBeNull();

  //   call.flush(fakeResponse);
  //   expect(result).toEqual(fakeResponse);
  //   expect(result).toHaveLength(2);
  // });
  // it('returns an empty array when there are no entries', () => {
  //   let result: TimeEntry[] | undefined;
  //   service.getAll().subscribe((entries) => (result = entries));

  //   const call = httpMock.expectOne(url);
  //   call.flush([]);

  //   expect(result).toEqual([]);
  // });
  it('GETs a page with paging, sorting and filters as query params', () => {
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

    const fullQuery: WipQuery = {
      page: 0,
      size: 20,
      sort: 'date',
      dir: 'asc',
      filters: {
        matter: 'm-100',
        timekeeper: 'u-7',
        from: '2026-01-01',
        to: '2026-12-31',
        status: undefined,
      },
    };
    let result: PagedResult<TimeEntry> | undefined;
    service.getWip(fullQuery).subscribe((entry) => (result = entry));
    const call = httpMock.expectOne((r) => r.url === url);
    expect(call.request.params.get('page')).toBe('0');
    expect(call.request.params.get('matter')).toBe('m-100');
    expect(call.request.params.has('status')).toBe(false);
    expect(call.request.params.get('size')).toBe('20');
    expect(call.request.params.get('sort')).toBe('date');
    expect(call.request.params.get('dir')).toBe('asc');
    expect(call.request.params.get('timekeeper')).toBe('u-7');
    expect(call.request.params.get('from')).toBe('2026-01-01');
    expect(call.request.params.get('to')).toBe('2026-12-31');
    call.flush(fakePage);
    expect(result).toEqual(fakePage);
  });
  it('sends no filter params when filters are empty', () => {
    service.getWip({ page: 1, size: 10, sort: 'hours', dir: 'desc', filters: {} }).subscribe();

    const call = httpMock.expectOne((r) => r.url === url);
    for (const key of ['matter', 'timekeeper', 'from', 'to', 'status']) {
      expect(call.request.params.has(key)).toBe(false);
    }
    expect(call.request.params.get('page')).toBe('1');
    call.flush({ items: [], total: 0, page: 1, size: 10 });
  });
  it('PUTs an update and returns the updated entry', () => {
    const req: UpdateTimeEntryRequest = {
      date: '2026-12-15',
      hours: 2.0,
      description: 'Reviewed lease agreement, drafted summary, sent to partner',
    };
    const fakeResponse: TimeEntry = {
      ...req,
      matterId: '',
      id: 'a1b2c3',
      timekeeperId: 'u-7',
      status: 'Draft',
      resolvedRate: 250,
      resolutionSource: 'MatterDefault',
      qualityScore: 92,
      suggestedRewrites: [],
    };

    let result: TimeEntry | undefined;
    service.update('a1b2c3', req).subscribe((entry) => (result = entry));

    const call = httpMock.expectOne(`${url}/a1b2c3`);
    expect(call.request.method).toBe('PUT');
    expect(call.request.body).toEqual(req);

    call.flush(fakeResponse);
    expect(result).toEqual(fakeResponse);
  });
  it('DELETEs an entry by id', () => {
    let completed = false;
    service.delete('a1b2c3').subscribe({
      complete: () => (completed = true),
    });

    const call = httpMock.expectOne(`${url}/a1b2c3`);
    expect(call.request.method).toBe('DELETE');
    expect(call.request.body).toBeNull();

    call.flush(null, { status: 204, statusText: 'No Content' });
    expect(completed).toBe(true);
  });
  it('Checks the quality of a description', () => {
    const description: checkQualityRequest = { description: 'Reviewed lease agreement' };
    const fakeResponse: ValidationResponse = {
      issues: [],
      qualityScore: 1,
      suggestedRewrites: [],
    };
    let result: ValidationResponse | undefined;
    service.checkQuality(description).subscribe((entry) => (result = entry));

    const call = httpMock.expectOne(`${url}/validate`);
    expect(call.request.method).toBe('POST');
    expect(call.request.body).toBe(description);

    call.flush(fakeResponse);
    expect(result).toEqual(fakeResponse);
  });
});
