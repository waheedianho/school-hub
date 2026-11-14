import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditTopMetric } from '../../data/super-admin-audit.models';

@Component({
  selector: 'school-hub-audit-metrics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-metrics.html',
  styleUrl: './audit-metrics.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditMetricsComponent {
  readonly metrics = input.required<AuditTopMetric[]>();
}
