import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { QualityIssue } from '../../models/quality';
import { computed } from '@angular/core';
import { QUALITY_BAND_HIGH, QUALITY_BAND_MEDIUM } from '../../utils/billing-rules';

@Component({
  selector: 'app-quality-badge',
  template: `<div class="quality-badge-wrapper" aria-live="polite">
    <div class="quality-badge" [class]="bandClass()" aria-live="polite">
      Quality: {{ score() }} ({{ band().label }})
    </div>
    @for (issue of issues(); track issue.code) {
      <p class="quality-issue">{{ issue.message }}</p>
    }
  </div> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './quality-badge.scss',
})
export class QualityBadge {
  readonly score = input.required<number>();
  readonly issues = input<QualityIssue[]>([]);
  readonly band = computed(() => {
    const s = this.score();
    if (s >= QUALITY_BAND_HIGH) return { key: 'high', label: 'Good' };
    if (s >= QUALITY_BAND_MEDIUM) return { key: 'medium', label: 'Fair' };
    return { key: 'low', label: 'Poor' };
  });

  readonly bandClass = computed(() => `quality-badge--${this.band().key}`);
}
