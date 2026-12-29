import { TimeEntryStatus } from './time-entry';
export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number; //1-based
  size: number;
}
export type SortDirection = 'asc' | 'desc';
export interface WipFilters {
  matter?: string;
  timekeeper?: string;
  from?: string; //from/to are ISO yyyy-MM-dd strings
  to?: string;
  status?: TimeEntryStatus;
}
export interface WipQuery {
  page: number;
  size: number;
  sort: 'date' | 'hours' | 'matterId';
  dir: SortDirection;
  filters: WipFilters;
}
