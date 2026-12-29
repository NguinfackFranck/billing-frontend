import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  checkQualityRequest,
  CreateTimeEntryRequest,
  TimeEntry,
  UpdateTimeEntryRequest,
} from '../../shared/models/time-entry';
import { WipQuery } from '../../shared/models/paging';
import { PagedResult } from '../../shared/models/paging';
import { environment } from '../../../environments/environment';
import { ValidationResponse } from '../../shared/models/quality';
import { BulkActionRequest, WriteDownRequest, BulkActionResult } from '../../shared/models/billing';

@Injectable({ providedIn: 'root' })
export class TimeEntryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/time-entries`;

  create(req: CreateTimeEntryRequest): Observable<TimeEntry> {
    return this.http.post<TimeEntry>(this.baseUrl, req);
  }
  getById(id: string): Observable<TimeEntry> {
    return this.http.get<TimeEntry>(`${this.baseUrl}/${id}`);
  }
  //   getWip(query: WipQuery): Observable<PagedResult<TimeEntry>> {
  //   return of({
  //     items: [ /* 2–3 fake TimeEntry objects */ ],
  //     total: 3,
  //     page: 0,
  //     size: 20,
  //   });
  // }
  getWip(query: WipQuery): Observable<PagedResult<TimeEntry>> {
    let params = new HttpParams()
      .set('page', String(query.page))
      .set('size', String(query.size))
      .set('sort', query.sort)
      .set('dir', query.dir);
    const { matter, timekeeper, from, to, status } = query.filters;
    if (matter) params = params.set('matter', matter);
    if (timekeeper) params = params.set('timekeeper', timekeeper);
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    if (status) params = params.set('status', status);
    return this.http.get<PagedResult<TimeEntry>>(this.baseUrl, { params });
  }
  update(id: string, req: UpdateTimeEntryRequest): Observable<TimeEntry> {
    return this.http.put<TimeEntry>(`${this.baseUrl}/${id}`, req);
  }
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
  checkQuality(req: checkQualityRequest): Observable<ValidationResponse> {
    return this.http.post<ValidationResponse>(`${this.baseUrl}/validate`, req);
  }
  bulkApprove(req: BulkActionRequest): Observable<BulkActionResult> {
    return this.http.post<BulkActionResult>(`${this.baseUrl}/approve`, req);
  }
  bulkWriteDown(req: WriteDownRequest): Observable<BulkActionResult> {
    return this.http.post<BulkActionResult>(`${this.baseUrl}/write-down`, req);
  }
}
