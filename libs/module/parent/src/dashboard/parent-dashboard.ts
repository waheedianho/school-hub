import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ActivityListComponent,
  DashboardCardComponent,
  PerformanceChartComponent,
  ProgressListComponent,
  StatusBadgeComponent,
  SummaryStatComponent,
  TaskListComponent,
  UiTone,
} from '@school-hub/ui-elements';
import { ParentContextStore } from '../data/parent-context.store';
import { PARENT_DASHBOARD_BY_CHILD } from '../data/parent-dashboard.data';
import { ParentChildDashboardData } from '../data/parent-dashboard.models';

@Component({
  selector: 'school-hub-parent-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    SummaryStatComponent,
    DashboardCardComponent,
    PerformanceChartComponent,
    ProgressListComponent,
    TaskListComponent,
    StatusBadgeComponent,
    ActivityListComponent,
  ],
  templateUrl: './parent-dashboard.html',
  styleUrl: './parent-dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentDashboardComponent {
  private readonly parentContext = inject(ParentContextStore);

  readonly activeChild = this.parentContext.activeChild;

  readonly detail = computed<ParentChildDashboardData>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return (
      PARENT_DASHBOARD_BY_CHILD[childId] ?? PARENT_DASHBOARD_BY_CHILD['lrn-002']
    );
  });

  readonly averageTone = computed<UiTone>(() => {
    const score = this.activeChild()?.averageScore ?? 0;
    if (score >= 75) return 'green';
    if (score >= 60) return 'blue';
    return 'orange';
  });

  readonly attendanceTone = computed<UiTone>(() => {
    const rate = this.activeChild()?.attendanceRate ?? 0;
    return rate >= 90 ? 'green' : 'orange';
  });

  readonly actionItemsCount = computed(() => {
    const child = this.activeChild();
    if (!child) return 0;
    return child.unreadMessagesCount + child.pendingConsentsCount;
  });

  readonly actionItemsSummary = computed(() => {
    const child = this.activeChild();
    if (!child) return 'No pending items';
    const parts: string[] = [];
    parts.push(
      `${child.unreadMessagesCount} unread ${child.unreadMessagesCount === 1 ? 'message' : 'messages'}`,
    );
    parts.push(
      `${child.pendingConsentsCount} ${child.pendingConsentsCount === 1 ? 'consent' : 'consents'}`,
    );
    return parts.join(' · ');
  });
}
