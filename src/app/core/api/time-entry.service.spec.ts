import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TimeEntryService } from './time-entry.service';
import { CreateTimeEntryRequest, TimeEntry } from '../../shared/models/time-entry';
import { environment } from '../../../environments/environment';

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
});