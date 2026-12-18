import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  checkQualityRequest,
  CreateTimeEntryRequest,
  TimeEntry,
  UpdateTimeEntryRequest,
} from '../../shared/models/time-entry';
import { environment } from '../../../environments/environment';
import { ValidationResponse } from '../../shared/models/quality';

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
  getAll(): Observable<TimeEntry[]> {
    return this.http.get<TimeEntry[]>(this.baseUrl);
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
}
