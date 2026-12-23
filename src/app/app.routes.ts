import { Routes } from '@angular/router';
import { Shell } from './layout/shell/shell/shell';
import { authGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      {
        path: 'time-entry',
        loadComponent: () =>
          import('./features/time-entry/time-entry-form/time-entry-form').then(
            (m) => m.TimeEntryForm,
          ),
      },
      { path: '', pathMatch: 'full', redirectTo: 'time-entry' },
      {
        path: 'timesheet',
        loadComponent: () =>
          import('./features/timesheet/timesheet-grid/timesheet-grid').then((m) => m.TimesheetGrid),
      },
      {
        path: 'wip',
        loadComponent: () => import('./features/wip/wip-list/wip-list').then((m) => m.WipList),
      },
    ],
  },
];
