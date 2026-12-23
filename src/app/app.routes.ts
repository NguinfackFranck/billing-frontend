import { Routes } from '@angular/router';

export const routes: Routes = [
    {path: 'time-entry', loadComponent: () => import('./features/time-entry/time-entry-form/time-entry-form')
        .then(m => m.TimeEntryForm)},
    { path: '', pathMatch: 'full', redirectTo: 'time-entry' },
    {path:'timesheet-grid', loadComponent:() =>import('./features/timesheet/timesheet-grid/timesheet-grid')
        .then((m) => m.TimesheetGrid),
  },
  {
    path: 'wip',
    loadComponent: () =>
      import('./features/wip/wip-list/wip-list').then(
        (m) => m.WipList,
      ),
  },

];
