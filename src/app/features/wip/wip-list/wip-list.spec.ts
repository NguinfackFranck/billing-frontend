import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WipList } from './wip-list';

describe('WipList', () => {
  let component: WipList;
  let fixture: ComponentFixture<WipList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WipList],
    }).compileComponents();

    fixture = TestBed.createComponent(WipList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
