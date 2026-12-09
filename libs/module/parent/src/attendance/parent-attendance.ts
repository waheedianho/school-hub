import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ActivityWeekComponent,
  DashboardCardComponent,
  FeedbackNoteComponent,
  FilterTab,
  FilterTabsComponent,
  StatusBadgeComponent,
  SummaryStatComponent,
} from '@school-hub/ui-elements';
import { PARENT_ATTENDANCE_BY_CHILD } from '../data/parent-attendance.data';
import {
  AbsenceReasonCategory,
  AttendanceStatus,
  ParentAbsenceNotice,
  ParentChildAttendanceData,
  WeekdayId,
} from '../data/parent-attendance.models';
import { ParentContextStore } from '../data/parent-context.store';

export const PARENT_ABSENCE_NOTICES_STORAGE_KEY =
  'school-hub:parent-absence-notices:v1';

type LogFilterId = 'all' | AttendanceStatus;
type TimetableFilterId = 'all' | WeekdayId;

function readStoredNotices(raw: string | null): ParentAbsenceNotice[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ParentAbsenceNotice =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ParentAbsenceNotice).id === 'string' &&
        typeof (item as ParentAbsenceNotice).childId === 'string' &&
        typeof (item as ParentAbsenceNotice).date === 'string' &&
        typeof (item as ParentAbsenceNotice).notes === 'string',
    );
  } catch {
    return [];
  }
}

@Component({
  selector: 'school-hub-parent-attendance',
  standalone: true,
  imports: [
    RouterLink,
    SummaryStatComponent,
    DashboardCardComponent,
    ActivityWeekComponent,
    FilterTabsComponent,
    StatusBadgeComponent,
    FeedbackNoteComponent,
  ],
  templateUrl: './parent-attendance.html',
  styleUrl: './parent-attendance.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentAttendanceComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly parentContext = inject(ParentContextStore);

  readonly logFilter = signal<LogFilterId>('all');
  readonly dayFilter = signal<TimetableFilterId>('all');
  readonly selectedWeekDate = signal<string>('2025-05-20');

  readonly noticeDate = signal<string>('2025-05-22');
  readonly noticeReason = signal<AbsenceReasonCategory>(
    'Medical / Clinic Appointment',
  );
  readonly noticeNotes = signal<string>('');
  readonly formFeedback = signal<string | null>(null);
  readonly formError = signal<string | null>(null);

  private readonly noticesState = signal<ParentAbsenceNotice[]>(
    this.restoreNotices(),
  );

  readonly reasonOptions: readonly AbsenceReasonCategory[] = [
    'Medical / Clinic Appointment',
    'Family Emergency',
    'Educational Travel',
    'Other',
  ];

  readonly activeChild = this.parentContext.activeChild;

  readonly attendance = computed<ParentChildAttendanceData>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return (
      PARENT_ATTENDANCE_BY_CHILD[childId] ??
      PARENT_ATTENDANCE_BY_CHILD['lrn-002']
    );
  });

  readonly selectedWeekDayInfo = computed(() => {
    const date = this.selectedWeekDate();
    return (
      this.attendance().weekStrip.find((day) => day.date === date) ??
      this.attendance().weekStrip[1] ??
      this.attendance().weekStrip[0]
    );
  });

  readonly logFilterTabs = computed<FilterTab[]>(() => {
    const logs = this.attendance().logs;
    const count = (status: AttendanceStatus) =>
      logs.filter((l) => l.status === status).length;
    return [
      { id: 'all', label: 'All', count: logs.length },
      { id: 'Present', label: 'Present', count: count('Present') },
      { id: 'Late', label: 'Late', count: count('Late') },
      { id: 'Absent', label: 'Absent', count: count('Absent') },
    ];
  });

  readonly filteredLogs = computed(() => {
    const filter = this.logFilter();
    const logs = this.attendance().logs;
    if (filter === 'all') return logs;
    return logs.filter((entry) => entry.status === filter);
  });

  readonly dayFilterTabs: readonly FilterTab[] = [
    { id: 'all', label: 'All Days' },
    { id: 'Mon', label: 'Mon' },
    { id: 'Tue', label: 'Tue' },
    { id: 'Wed', label: 'Wed' },
    { id: 'Thu', label: 'Thu' },
    { id: 'Fri', label: 'Fri' },
  ];

  readonly filteredTimetable = computed(() => {
    const day = this.dayFilter();
    const slots = this.attendance().timetable;
    if (day === 'all') return slots;
    return slots.filter((slot) => slot.day === day);
  });

  readonly childNotices = computed(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return this.noticesState().filter((n) => n.childId === childId);
  });

  onWeekDaySelected(date: string): void {
    this.selectedWeekDate.set(date);
  }

  onLogFilterChanged(status: string): void {
    this.logFilter.set(status as LogFilterId);
  }

  onDayFilterChanged(day: string): void {
    this.dayFilter.set(day as TimetableFilterId);
  }

  onDateInput(event: Event): void {
    this.noticeDate.set((event.target as HTMLInputElement).value);
    this.formError.set(null);
  }

  onReasonChange(event: Event): void {
    this.noticeReason.set(
      (event.target as HTMLSelectElement).value as AbsenceReasonCategory,
    );
  }

  onNotesInput(event: Event): void {
    this.noticeNotes.set((event.target as HTMLTextAreaElement).value);
    this.formError.set(null);
  }

  submitAbsenceNotice(event: Event): void {
    event.preventDefault();
    const child = this.activeChild();
    const date = this.noticeDate().trim();
    const notes = this.noticeNotes().trim();

    if (!child) return;
    if (!date) {
      this.formError.set('Please select the absence date.');
      return;
    }
    if (notes.length < 5) {
      this.formError.set(
        'Please include a brief note explaining the absence (at least 5 characters).',
      );
      return;
    }

    const created: ParentAbsenceNotice = {
      id: `abs-${Date.now()}`,
      childId: child.id,
      date,
      reasonCategory: this.noticeReason(),
      notes,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      deliveryMode: 'Saved on this device (local preview)',
    };

    const next = [created, ...this.noticesState()];
    this.noticesState.set(next);
    this.persistNotices(next);
    this.noticeNotes.set('');
    this.formError.set(null);
    this.formFeedback.set(
      `Absence notice for ${child.firstName} on ${date} saved locally on this device.`,
    );
  }

  removeNotice(noticeId: string): void {
    const next = this.noticesState().filter((item) => item.id !== noticeId);
    this.noticesState.set(next);
    this.persistNotices(next);
  }

  private restoreNotices(): ParentAbsenceNotice[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      return readStoredNotices(
        window.localStorage.getItem(PARENT_ABSENCE_NOTICES_STORAGE_KEY),
      );
    } catch {
      return [];
    }
  }

  private persistNotices(notices: ParentAbsenceNotice[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_ABSENCE_NOTICES_STORAGE_KEY,
        JSON.stringify(notices),
      );
    } catch {
      // Ignore storage failures safely.
    }
  }
}
