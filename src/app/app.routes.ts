import { Routes } from '@angular/router';

export const routes: Routes = [
    {path: 'time-entry', loadComponent: () => import('./features/time-entry/time-entry-form/time-entry-form')
        .then(m => m.TimeEntryForm)},
    { path: '', pathMatch: 'full', redirectTo: 'time-entry' },
];
