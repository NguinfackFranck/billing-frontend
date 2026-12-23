import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimesheetGrid } from './timesheet-grid';

describe('TimesheetGrid', () => {
  let component: TimesheetGrid;
  let fixture: ComponentFixture<TimesheetGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimesheetGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(TimesheetGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
