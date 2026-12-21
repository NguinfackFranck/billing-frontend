import { TestBed, ComponentFixture } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { QualityBadge } from './quality-badge';

describe('QualityBadge', () => {
  let fixture: ComponentFixture<QualityBadge>;
  

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QualityBadge],
    }).compileComponents();

    fixture = TestBed.createComponent(QualityBadge);
   
  });

  function render(score: number) {
    fixture.componentRef.setInput('score', score);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows "Good" and the high class for score 90', () => {
    const el = render(90);

    const badge = el.querySelector('.quality-badge')!;
    expect(badge.textContent).toContain('Good');
    expect(badge.textContent).toContain('90');
    expect(badge.classList).toContain('quality-badge--high');
  });

  it('shows "Fair" and the medium class for score 60', () => {
    const el = render(60);

    const badge = el.querySelector('.quality-badge')!;
    expect(badge.textContent).toContain('Fair');
    expect(badge.classList).toContain('quality-badge--medium');
  });

  it('shows "Poor" and the low class for score 20', () => {
    const el = render(20);

    const badge = el.querySelector('.quality-badge')!;
    expect(badge.textContent).toContain('Poor');
    expect(badge.classList).toContain('quality-badge--low');
  });
});