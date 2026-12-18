export type TimeEntryStatus = 'Draft' | 'Submitted' | 'Approved' | 'WrittenDown' | 'Billed';

export interface TimeEntry {
  id: string;
  matterId: string;
  timekeeperId: string;
  date: string;
  hours: number;
  description: string;
  status: TimeEntryStatus;
  resolvedRate?: number;
  resolutionSource?: string;
  qualityScore?: number;
  suggestedRewrites?: string[];
}
export type CreateTimeEntryRequest = Pick<TimeEntry, 'matterId' | 'date' | 'hours' | 'description'>;
export type UpdateTimeEntryRequest = Pick<TimeEntry, 'date' | 'hours' | 'description'>;
export type checkQualityRequest = Pick<TimeEntry, 'description'>;
