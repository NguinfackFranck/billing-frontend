import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { Sidenav } from './sidenav';

describe('Sidenav', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidenav],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders one link per section pointing at the right route', () => {
    const fixture = TestBed.createComponent(Sidenav);
    fixture.detectChanges();

    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a'),
    ) as HTMLAnchorElement[];

    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/time-entry', '/timesheet', '/wip']);
  });
});
