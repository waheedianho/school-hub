import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ActivityBreakdownSlice,
  HighRiskAlert,
  RecentConfigAudit,
} from '../../data/super-admin-audit.models';

@Component({
  selector: 'school-hub-audit-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-sidebar.html',
  styleUrl: './audit-sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditSidebarComponent {
  readonly slices = input.required<ActivityBreakdownSlice[]>();
  readonly alerts = input.required<HighRiskAlert[]>();
  readonly recentAudits = input.required<RecentConfigAudit[]>();
  readonly totalLogs = input<number>(128456);

  readonly filterSecurity = output<void>();
  readonly downloadReport = output<void>();
  readonly reviewFlagged = output<void>();
  readonly openRetention = output<void>();
  readonly viewAllAlerts = output<void>();
  readonly viewAllAudits = output<void>();
  readonly selectAlert = output<HighRiskAlert>();

  readonly circumference = 251.327;

  getDashArray(percentage: number): string {
    const stroke = (percentage / 100) * this.circumference;
    return `${stroke.toFixed(2)} ${(this.circumference - stroke).toFixed(2)}`;
  }

  getDashOffset(index: number): number {
    let accumulated = 0;
    const all = this.slices();
    for (let i = 0; i < index; i++) {
      accumulated += all[i].percentage;
    }
    return -((accumulated / 100) * this.circumference);
  }

  onAlertClick(alert: HighRiskAlert): void {
    this.selectAlert.emit(alert);
  }
}
