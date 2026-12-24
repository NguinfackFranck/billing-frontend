import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { jwtInterceptor } from './jwt-interceptor';
import { environment } from '../../../environments/environment';

describe('jwtInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('adds the Authorization header to calls to our API', () => {
    const url = `${environment.apiUrl}/time-entries`;
    http.get(url).subscribe();

    const call = httpMock.expectOne(url);
    expect(call.request.headers.get('Authorization')).toBe('Bearer dev-stub-token');
    call.flush([]);
  });

  it('does not add the header to other hosts', () => {
    http.get('https://example.com/data').subscribe();

    const call = httpMock.expectOne('https://example.com/data');
    expect(call.request.headers.has('Authorization')).toBe(false);
    call.flush({});
  });
});
