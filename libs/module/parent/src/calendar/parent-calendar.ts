import { DOCUMENT, isPlatformBrowser } from '@angular/common';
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
  CalendarMarker,
  DashboardCardComponent,
  FilterTab,
  FilterTabsComponent,
  MonthCalendarComponent,
  StatusBadgeComponent,
  SummaryStatComponent,
  UiTone,
  downloadTextFile,
  shiftCalendarMonth,
} from '@school-hub/ui-elements';
import {
  CALENDAR_DEFAULT_MONTH,
  CALENDAR_TODAY_DATE,
  SCHOOL_CALENDAR_EVENTS,
  TERM_KEY_DATES,
} from '../data/parent-calendar.data';
import {
  CalendarCategory,
  LocalCalendarReminder,
  SchoolCalendarEvent,
} from '../data/parent-calendar.models';
import { ParentContextStore } from '../data/parent-context.store';

export const PARENT_CALENDAR_REMINDERS_STORAGE_KEY =
  'school-hub:parent-calendar-reminders:v1';

type CalendarFilterId = 'all' | CalendarCategory;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function readCalendarReminders(raw: string | null): LocalCalendarReminder[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalCalendarReminder =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as LocalCalendarReminder).id === 'string' &&
        typeof (item as LocalCalendarReminder).childId === 'string' &&
        typeof (item as LocalCalendarReminder).date === 'string' &&
        DATE_PATTERN.test((item as LocalCalendarReminder).date) &&
        typeof (item as LocalCalendarReminder).title === 'string' &&
        typeof (item as LocalCalendarReminder).note === 'string',
    );
  } catch {
    return [];
  }
}

@Component({
  selector: 'school-hub-parent-calendar',
  standalone: true,
  imports: [
    RouterLink,
    SummaryStatComponent,
    FilterTabsComponent,
    DashboardCardComponent,
    MonthCalendarComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './parent-calendar.html',
  styleUrl: './parent-calendar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentCalendarComponent {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly parentContext = inject(ParentContextStore);

  readonly todayDate = CALENDAR_TODAY_DATE;
  readonly termMilestones = TERM_KEY_DATES;

  readonly currentMonth = signal<string>(CALENDAR_DEFAULT_MONTH);
  readonly selectedDay = signal<string>('');
  readonly categoryFilter = signal<CalendarFilterId>('all');
  readonly exportMessage = signal<string | null>(null);

  readonly reminderDate = signal<string>(CALENDAR_TODAY_DATE);
  readonly reminderTitle = signal<string>('');
  readonly reminderNote = signal<string>('');
  readonly reminderError = signal<string | null>(null);
  readonly reminderSuccess = signal<string | null>(null);

  private readonly remindersState = signal<LocalCalendarReminder[]>(
    this.restoreReminders(),
  );

  readonly quickMonths = [
    { month: '2025-05', label: 'May 2025' },
    { month: '2025-06', label: 'Jun 2025' },
    { month: '2025-07', label: 'Jul 2025' },
  ] as const;

  readonly activeChild = this.parentContext.activeChild;

  readonly visibleSchoolEvents = computed<SchoolCalendarEvent[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return SCHOOL_CALENDAR_EVENTS.filter(
      (ev) => ev.childIds === 'all' || ev.childIds.includes(childId),
    );
  });

  readonly childReminders = computed<LocalCalendarReminder[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return this.remindersState().filter((rem) => rem.childId === childId);
  });

  readonly activeMonthLabel = computed(() =>
    new Date(this.currentMonth() + '-01T12:00:00Z').toLocaleDateString(
      'en-US',
      { month: 'long', year: 'numeric', timeZone: 'UTC' },
    ),
  );

  readonly selectedDayLabel = computed(() => {
    const day = this.selectedDay();
    if (!day) return '';
    return new Date(day + 'T12:00:00Z').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  });

  readonly monthScopedEvents = computed<SchoolCalendarEvent[]>(() => {
    const monthPrefix = this.currentMonth();
    return this.visibleSchoolEvents().filter((ev) =>
      ev.date.startsWith(monthPrefix),
    );
  });

  readonly filterTabs = computed<FilterTab[]>(() => {
    const events = this.monthScopedEvents();
    const count = (cat: CalendarCategory) =>
      events.filter((ev) => ev.category === cat).length;

    return [
      { id: 'all', label: 'All Events', count: events.length },
      {
        id: 'Exams & Tests',
        label: 'Exams & Tests',
        count: count('Exams & Tests'),
      },
      {
        id: 'Meetings & Events',
        label: 'Meetings & Events',
        count: count('Meetings & Events'),
      },
      {
        id: 'Holidays & Breaks',
        label: 'Holidays & Breaks',
        count: count('Holidays & Breaks'),
      },
      {
        id: 'Academic Milestones',
        label: 'Milestones',
        count: count('Academic Milestones'),
      },
    ];
  });

  readonly filteredEvents = computed<SchoolCalendarEvent[]>(() => {
    const cat = this.categoryFilter();
    const day = this.selectedDay();
    const inMonth = this.monthScopedEvents();
    const byCat =
      cat === 'all' ? inMonth : inMonth.filter((ev) => ev.category === cat);

    if (day && day.startsWith(this.currentMonth())) {
      return byCat.filter((ev) => ev.date === day);
    }
    return byCat;
  });

  readonly calendarMarkers = computed<CalendarMarker[]>(() => {
    const cat = this.categoryFilter();
    const school = this.visibleSchoolEvents()
      .filter((ev) => cat === 'all' || ev.category === cat)
      .map((ev) => ({ date: ev.date, label: ev.title }));
    const personal = this.childReminders().map((rem) => ({
      date: rem.date,
      label: rem.title,
    }));
    return [...school, ...personal];
  });

  readonly matchingReminders = computed<LocalCalendarReminder[]>(() => {
    const day = this.selectedDay();
    const monthPrefix = this.currentMonth();
    return this.childReminders().filter((rem) =>
      day && day.startsWith(monthPrefix)
        ? rem.date === day
        : rem.date.startsWith(monthPrefix),
    );
  });

  readonly examsCount = computed(
    () =>
      this.visibleSchoolEvents().filter((ev) => ev.category === 'Exams & Tests')
        .length,
  );

  readonly holidaysCount = computed(
    () =>
      this.visibleSchoolEvents().filter(
        (ev) => ev.category === 'Holidays & Breaks',
      ).length,
  );

  categoryTone(category: CalendarCategory): UiTone {
    switch (category) {
      case 'Exams & Tests':
        return 'orange';
      case 'Holidays & Breaks':
        return 'green';
      case 'Meetings & Events':
        return 'blue';
      default:
        return 'purple';
    }
  }

  dayNumberLabel(isoDate: string): string {
    return isoDate.slice(-2).replace(/^0/, '');
  }

  monthShortLabel(isoDate: string): string {
    return new Date(isoDate + 'T12:00:00Z').toLocaleDateString('en-US', {
      month: 'short',
      timeZone: 'UTC',
    });
  }

  onFilterChanged(next: string): void {
    this.categoryFilter.set(next as CalendarFilterId);
  }

  onDaySelected(isoDate: string): void {
    const next = this.selectedDay() === isoDate ? '' : isoDate;
    this.selectedDay.set(next);
    if (next) {
      this.reminderDate.set(next);
    }
  }

  onMonthChanged(delta: number): void {
    this.currentMonth.set(shiftCalendarMonth(this.currentMonth(), delta));
    this.selectedDay.set('');
  }

  selectQuickMonth(month: string): void {
    this.currentMonth.set(month);
    this.selectedDay.set('');
  }

  clearDaySelection(): void {
    this.selectedDay.set('');
  }

  exportTermSchedule(): void {
    const child = this.activeChild();
    const lines = [
      `Learno International Academy — Term 3 Calendar (${child?.name ?? 'Guardian View'})`,
      '========================================================================',
      ...this.visibleSchoolEvents().map(
        (ev) =>
          `${ev.dateDisplay} | ${ev.timeOrWindow} | [${ev.category}] ${ev.title} (${ev.locationOrNote})`,
      ),
    ];

    if (isPlatformBrowser(this.platformId)) {
      downloadTextFile(
        this.document,
        `school-calendar-${child?.firstName.toLowerCase() ?? 'term3'}.txt`,
        lines.join('\n'),
      );
    }
    this.exportMessage.set(
      `Term 3 schedule exported (${this.visibleSchoolEvents().length} events).`,
    );
  }

  onReminderDateInput(event: Event): void {
    this.reminderDate.set((event.target as HTMLInputElement).value);
    if (this.reminderError()) this.reminderError.set(null);
  }

  onReminderTitleInput(event: Event): void {
    this.reminderTitle.set((event.target as HTMLInputElement).value);
    if (this.reminderError()) this.reminderError.set(null);
  }

  onReminderNoteInput(event: Event): void {
    this.reminderNote.set((event.target as HTMLTextAreaElement).value);
  }

  submitReminder(event: Event): void {
    event.preventDefault();
    const child = this.activeChild();
    if (!child) return;

    const date = this.reminderDate().trim();
    const title = this.reminderTitle().trim();
    const note = this.reminderNote().trim();

    if (!DATE_PATTERN.test(date)) {
      this.reminderError.set('Please choose a valid calendar date.');
      this.reminderSuccess.set(null);
      return;
    }

    if (title.length < 4) {
      this.reminderError.set(
        'Please enter a reminder title (at least 4 characters).',
      );
      this.reminderSuccess.set(null);
      return;
    }

    const entry: LocalCalendarReminder = {
      id: `cal-rem-${Date.now()}`,
      childId: child.id,
      date,
      title,
      note: note || 'Personal guardian calendar note.',
      createdAtLabel: 'Saved locally just now',
    };

    const next = [entry, ...this.remindersState()];
    this.remindersState.set(next);
    this.persistReminders(next);

    this.currentMonth.set(date.slice(0, 7));
    this.reminderTitle.set('');
    this.reminderNote.set('');
    this.reminderError.set(null);
    this.reminderSuccess.set(
      `Reminder "${title}" saved on this device for ${date}.`,
    );
  }

  removeReminder(reminderId: string): void {
    const next = this.remindersState().filter((rem) => rem.id !== reminderId);
    this.remindersState.set(next);
    this.persistReminders(next);
  }

  private restoreReminders(): LocalCalendarReminder[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      return readCalendarReminders(
        window.localStorage.getItem(PARENT_CALENDAR_REMINDERS_STORAGE_KEY),
      );
    } catch {
      return [];
    }
  }

  private persistReminders(data: LocalCalendarReminder[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_CALENDAR_REMINDERS_STORAGE_KEY,
        JSON.stringify(data),
      );
    } catch {
      // Safe fallback when storage is unavailable
    }
  }
}
