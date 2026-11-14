import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LOG_VOLUME_TREND_DATA,
  REVIEW_TIME_TREND_DATA,
  SUSPICIOUS_RATE_TREND_DATA,
} from '../../data/super-admin-audit.data';

@Component({
  selector: 'school-hub-audit-bottom-metrics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-bottom-metrics.html',
  styleUrl: './audit-bottom-metrics.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditBottomMetricsComponent {
  readonly logVolumeData = LOG_VOLUME_TREND_DATA;
  readonly reviewTimeData = REVIEW_TIME_TREND_DATA;
  readonly suspiciousRateData = SUSPICIOUS_RATE_TREND_DATA;

  readonly donutCircumference = 201.06; // 2 * PI * 32

  getPolylinePoints(
    data: Array<{ value: number }>,
    minVal: number,
    maxVal: number,
    width = 220,
    height = 55,
  ): string {
    const range = maxVal - minVal || 1;
    const step = width / (data.length - 1);
    return data
      .map((d, i) => {
        const x = i * step;
        const y = height - ((d.value - minVal) / range) * (height - 10) - 5;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }

  getPointsArray(
    data: Array<{ value: number }>,
    minVal: number,
    maxVal: number,
    width = 220,
    height = 55,
  ): Array<{ x: number; y: number }> {
    const range = maxVal - minVal || 1;
    const step = width / (data.length - 1);
    return data.map((d, i) => ({
      x: Number((i * step).toFixed(1)),
      y: Number(
        (height - ((d.value - minVal) / range) * (height - 10) - 5).toFixed(1),
      ),
    }));
  }
}
