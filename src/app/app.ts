import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
// import { TimeEntryForm } from './features/time-entry/time-entry-form/time-entry-form';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ],
  template: `<router-outlet />`,
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly title = signal('billing-frontend');
}
