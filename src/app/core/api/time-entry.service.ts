import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateTimeEntryRequest, TimeEntry } from '../../shared/models/time-entry';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TimeEntryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/time-entries`;

  create(req: CreateTimeEntryRequest): Observable<TimeEntry> {
    return this.http.post<TimeEntry>(this.baseUrl, req);
  }
  getById(id:string): Observable<TimeEntry>{
    return this.http.get<TimeEntry>(`${this.baseUrl}/${id}`);
  }
}