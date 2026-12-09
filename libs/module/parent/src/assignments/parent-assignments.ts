import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  DashboardCardComponent,
  FeedbackNoteComponent,
  FilterTab,
  FilterTabsComponent,
  StatusBadgeComponent,
  SummaryStatComponent,
} from '@school-hub/ui-elements';
import { map } from 'rxjs';
import { PARENT_ASSIGNMENTS_DATA } from '../data/parent-assignments.data';
import {
  ParentAssignmentItem,
  ParentAssignmentStatus,
} from '../data/parent-assignments.models';
import { ParentContextStore } from '../data/parent-context.store';

export const PARENT_TASK_CHECKS_STORAGE_KEY =
  'school-hub:parent-task-checks:v1';

type AssignmentFilterId = 'all' | ParentAssignmentStatus;

function readHomeChecks(raw: string | null): Record<string, boolean> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const valid: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'boolean') {
        valid[key] = value;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

@Component({
  selector: 'school-hub-parent-assignments',
  standalone: true,
  imports: [
    RouterLink,
    SummaryStatComponent,
    FilterTabsComponent,
    DashboardCardComponent,
    StatusBadgeComponent,
    FeedbackNoteComponent,
  ],
  templateUrl: './parent-assignments.html',
  styleUrl: './parent-assignments.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentAssignmentsComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly parentContext = inject(ParentContextStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly statusFilter = signal<AssignmentFilterId>('all');
  readonly subjectFilter = signal<string>('all');
  readonly searchQuery = signal<string>('');
  readonly homeChecks = signal<Record<string, boolean>>(this.restoreChecks());

  private readonly taskParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('taskId'))),
    { initialValue: null },
  );

  readonly activeChild = this.parentContext.activeChild;

  readonly childAssignments = computed<ParentAssignmentItem[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return PARENT_ASSIGNMENTS_DATA.filter((item) => item.childId === childId);
  });

  readonly subjects = computed(() => {
    const seen = new Map<string, string>();
    for (const item of this.childAssignments()) {
      if (!seen.has(item.subjectId)) {
        seen.set(item.subjectId, item.subject);
      }
    }
    return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
  });

  readonly statusTabs = computed<FilterTab[]>(() => {
    const items = this.childAssignments();
    const count = (status: ParentAssignmentStatus) =>
      items.filter((i) => i.status === status).length;

    return [
      { id: 'all', label: 'All', count: items.length },
      { id: 'Pending', label: 'Pending', count: count('Pending') },
      { id: 'Overdue', label: 'Overdue', count: count('Overdue') },
      { id: 'Submitted', label: 'Submitted', count: count('Submitted') },
      { id: 'Graded', label: 'Graded', count: count('Graded') },
    ];
  });

  readonly filteredAssignments = computed<ParentAssignmentItem[]>(() => {
    const status = this.statusFilter();
    const subject = this.subjectFilter();
    const query = this.searchQuery().trim().toLowerCase();

    return this.childAssignments().filter((item) => {
      if (status !== 'all' && item.status !== status) return false;
      if (subject !== 'all' && item.subjectId !== subject) return false;
      if (
        query &&
        !item.title.toLowerCase().includes(query) &&
        !item.subject.toLowerCase().includes(query) &&
        !item.teacher.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  });

  readonly selectedAssignment = computed<ParentAssignmentItem | null>(() => {
    const list = this.filteredAssignments();
    if (list.length === 0) return null;
    const requestedId = this.taskParam();
    if (requestedId) {
      const matched = list.find((item) => item.id === requestedId);
      if (matched) return matched;
    }
    return list[0];
  });

  readonly duePendingCount = computed(
    () =>
      this.childAssignments().filter(
        (i) => i.status === 'Pending' || i.status === 'Overdue',
      ).length,
  );

  readonly overdueCount = computed(
    () => this.childAssignments().filter((i) => i.status === 'Overdue').length,
  );

  readonly completedCount = computed(
    () =>
      this.childAssignments().filter(
        (i) => i.status === 'Submitted' || i.status === 'Graded',
      ).length,
  );

  readonly completionRate = computed(() => {
    const total = this.childAssignments().length;
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  });

  readonly isCheckedAtHome = computed(() => {
    const selected = this.selectedAssignment();
    if (!selected) return false;
    return Boolean(this.homeChecks()[selected.id]);
  });

  onStatusChanged(status: string): void {
    this.statusFilter.set(status as AssignmentFilterId);
  }

  onSubjectChanged(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.subjectFilter.set(select.value);
  }

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  clearFilters(): void {
    this.statusFilter.set('all');
    this.subjectFilter.set('all');
    this.searchQuery.set('');
  }

  selectAssignment(taskId: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { taskId },
      queryParamsHandling: 'merge',
    });
  }

  toggleCheckedAtHome(): void {
    const selected = this.selectedAssignment();
    if (!selected) return;

    const current = this.homeChecks();
    const next = {
      ...current,
      [selected.id]: !current[selected.id],
    };
    this.homeChecks.set(next);
    this.persistChecks(next);
  }

  private restoreChecks(): Record<string, boolean> {
    if (!isPlatformBrowser(this.platformId)) return {};
    try {
      return readHomeChecks(
        window.localStorage.getItem(PARENT_TASK_CHECKS_STORAGE_KEY),
      );
    } catch {
      return {};
    }
  }

  private persistChecks(map: Record<string, boolean>): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_TASK_CHECKS_STORAGE_KEY,
        JSON.stringify(map),
      );
    } catch {
      // Ignore storage quota or private mode failures safely.
    }
  }
}
