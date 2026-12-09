import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  DashboardCardComponent,
  FilterTab,
  FilterTabsComponent,
  ProgressBarComponent,
  StatusBadgeComponent,
  SummaryStatComponent,
  UiTone,
} from '@school-hub/ui-elements';
import { ParentContextStore } from '../data/parent-context.store';
import {
  MEETING_STAFF_BY_CHILD,
  PARENT_MEETINGS_DATA,
  PARENT_SUPPORT_PLANS_DATA,
} from '../data/parent-meetings.data';
import {
  LocalMeetingRequest,
  MeetingMode,
  MeetingRequestTopic,
  MeetingStatus,
  ParentMeetingItem,
  ParentSupportPlan,
  SupportPlanStatus,
} from '../data/parent-meetings.models';

export const PARENT_MEETINGS_OVERRIDES_STORAGE_KEY =
  'school-hub:parent-meetings-overrides:v1';
export const PARENT_MEETING_REQUESTS_STORAGE_KEY =
  'school-hub:parent-meeting-requests:v1';
export const PARENT_SUPPORT_ACK_STORAGE_KEY =
  'school-hub:parent-support-ack:v1';

type MeetingFilterId = 'all' | 'upcoming' | 'completed';

const VALID_MEETING_STATUSES: readonly MeetingStatus[] = [
  'Confirmed',
  'Pending Response',
  'Reschedule Requested',
  'Cancelled',
  'Completed',
];

function readMeetingOverrides(
  raw: string | null,
): Record<string, MeetingStatus> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const valid: Record<string, MeetingStatus> = {};
    for (const [id, status] of Object.entries(parsed)) {
      if (
        typeof status === 'string' &&
        VALID_MEETING_STATUSES.includes(status as MeetingStatus)
      ) {
        valid[id] = status as MeetingStatus;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function readMeetingRequests(raw: string | null): LocalMeetingRequest[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalMeetingRequest =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as LocalMeetingRequest).id === 'string' &&
        typeof (item as LocalMeetingRequest).childId === 'string' &&
        typeof (item as LocalMeetingRequest).notes === 'string',
    );
  } catch {
    return [];
  }
}

function readSupportAckIds(raw: string | null): Record<string, boolean> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const valid: Record<string, boolean> = {};
    for (const [id, flag] of Object.entries(parsed)) {
      if (typeof flag === 'boolean') {
        valid[id] = flag;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

@Component({
  selector: 'school-hub-parent-meetings',
  standalone: true,
  imports: [
    RouterLink,
    SummaryStatComponent,
    FilterTabsComponent,
    DashboardCardComponent,
    ProgressBarComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './parent-meetings.html',
  styleUrl: './parent-meetings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentMeetingsComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly parentContext = inject(ParentContextStore);

  readonly meetingFilter = signal<MeetingFilterId>('all');
  readonly expandedMeetingId = signal<string | null>(null);
  readonly meetingNotice = signal<string | null>(null);

  readonly requestTopic = signal<MeetingRequestTopic>(
    'Academic Support Review',
  );
  readonly preferredWith = signal<string>(MEETING_STAFF_BY_CHILD['lrn-002'][0]);
  readonly preferredSlotLabel = signal<string>(
    'Weekday morning (9:00 AM – 11:00 AM)',
  );
  readonly preferredMode = signal<MeetingMode>('Video Call');
  readonly requestNotes = signal<string>('');
  readonly requestError = signal<string | null>(null);
  readonly requestSuccess = signal<string | null>(null);

  private readonly overridesState = signal<Record<string, MeetingStatus>>(
    this.restoreOverrides(),
  );
  private readonly requestsState = signal<LocalMeetingRequest[]>(
    this.restoreRequests(),
  );
  private readonly supportAckState = signal<Record<string, boolean>>(
    this.restoreSupportAcks(),
  );

  readonly topics: readonly MeetingRequestTopic[] = [
    'Academic Support Review',
    'Subject Progress Check-In',
    'Attendance & Pastoral Care',
    'General Parent-Teacher Conference',
  ];

  readonly modes: readonly MeetingMode[] = [
    'Video Call',
    'In-Person',
    'Hybrid (Room or Video)',
  ];

  readonly slotOptions: readonly string[] = [
    'Weekday morning (9:00 AM – 11:00 AM)',
    'After school (3:30 PM – 4:30 PM)',
    'Friday parent slot (1:00 PM – 3:00 PM)',
  ];

  readonly activeChild = this.parentContext.activeChild;

  readonly staffOptions = computed<readonly string[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return MEETING_STAFF_BY_CHILD[childId] ?? MEETING_STAFF_BY_CHILD['lrn-002'];
  });

  readonly childMeetings = computed<ParentMeetingItem[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    const overrides = this.overridesState();
    return PARENT_MEETINGS_DATA.filter((item) => item.childId === childId).map(
      (item) => {
        const override = overrides[item.id];
        return override ? { ...item, status: override } : item;
      },
    );
  });

  readonly filterTabs = computed<FilterTab[]>(() => {
    const items = this.childMeetings();
    const upcomingCount = items.filter((m) =>
      this.isUpcomingStatus(m.status),
    ).length;
    const completedCount = items.filter(
      (m) => m.status === 'Completed' || m.status === 'Cancelled',
    ).length;

    return [
      { id: 'all', label: 'All', count: items.length },
      { id: 'upcoming', label: 'Upcoming', count: upcomingCount },
      { id: 'completed', label: 'Past & Cancelled', count: completedCount },
    ];
  });

  readonly filteredMeetings = computed<ParentMeetingItem[]>(() => {
    const filter = this.meetingFilter();
    const items = this.childMeetings();
    if (filter === 'upcoming') {
      return items.filter((m) => this.isUpcomingStatus(m.status));
    }
    if (filter === 'completed') {
      return items.filter(
        (m) => m.status === 'Completed' || m.status === 'Cancelled',
      );
    }
    return items;
  });

  readonly childSupportPlans = computed<ParentSupportPlan[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return PARENT_SUPPORT_PLANS_DATA.filter((plan) => plan.childId === childId);
  });

  readonly childRequests = computed<LocalMeetingRequest[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return this.requestsState().filter((req) => req.childId === childId);
  });

  readonly confirmedMeetingsCount = computed(
    () => this.childMeetings().filter((m) => m.status === 'Confirmed').length,
  );

  readonly pendingResponseCount = computed(
    () =>
      this.childMeetings().filter(
        (m) =>
          m.status === 'Pending Response' ||
          m.status === 'Reschedule Requested',
      ).length,
  );

  readonly activeSupportPlansCount = computed(
    () =>
      this.childSupportPlans().filter((plan) => plan.status !== 'Completed')
        .length,
  );

  constructor() {
    this.syncUpcomingMeetingsCounts();

    effect(() => {
      const options = this.staffOptions();
      if (options.length > 0 && !options.includes(this.preferredWith())) {
        this.preferredWith.set(options[0]);
      }
    });
  }

  isUpcomingStatus(status: MeetingStatus): boolean {
    return (
      status === 'Confirmed' ||
      status === 'Pending Response' ||
      status === 'Reschedule Requested'
    );
  }

  meetingTone(status: MeetingStatus): UiTone {
    if (status === 'Confirmed' || status === 'Completed') return 'green';
    if (status === 'Pending Response' || status === 'Reschedule Requested') {
      return 'orange';
    }
    return 'red';
  }

  supportTone(status: SupportPlanStatus): UiTone {
    if (status === 'Completed') return 'green';
    if (status === 'Active') return 'blue';
    return 'orange';
  }

  isPlanAcknowledged(planId: string): boolean {
    return Boolean(this.supportAckState()[planId]);
  }

  onFilterChanged(next: string): void {
    this.meetingFilter.set(next as MeetingFilterId);
  }

  toggleMeetingAgenda(meetingId: string): void {
    this.expandedMeetingId.set(
      this.expandedMeetingId() === meetingId ? null : meetingId,
    );
  }

  updateMeetingStatus(meetingId: string, status: MeetingStatus): void {
    const next = {
      ...this.overridesState(),
      [meetingId]: status,
    };
    this.overridesState.set(next);
    this.persistOverrides(next);
    this.syncUpcomingMeetingsCounts();

    const actionLabels: Record<MeetingStatus, string> = {
      Confirmed: 'Attendance confirmed on this device.',
      'Reschedule Requested':
        'Reschedule preference noted on this device. Message your teacher to finalize a new time.',
      Cancelled: 'Meeting declined/cancelled on this device.',
      'Pending Response': 'Marked as pending response on this device.',
      Completed: 'Marked completed on this device.',
    };
    this.meetingNotice.set(actionLabels[status]);
  }

  toggleSupportPlanAck(planId: string): void {
    const current = this.supportAckState();
    const next = {
      ...current,
      [planId]: !current[planId],
    };
    this.supportAckState.set(next);
    this.persistSupportAcks(next);
  }

  onTopicChange(event: Event): void {
    const value = (event.target as HTMLSelectElement)
      .value as MeetingRequestTopic;
    this.requestTopic.set(value);
  }

  onStaffChange(event: Event): void {
    this.preferredWith.set((event.target as HTMLSelectElement).value);
  }

  onSlotChange(event: Event): void {
    this.preferredSlotLabel.set((event.target as HTMLSelectElement).value);
  }

  onModeChange(event: Event): void {
    this.preferredMode.set(
      (event.target as HTMLSelectElement).value as MeetingMode,
    );
  }

  onNotesInput(event: Event): void {
    this.requestNotes.set((event.target as HTMLTextAreaElement).value);
    if (this.requestError()) {
      this.requestError.set(null);
    }
  }

  submitMeetingRequest(event: Event): void {
    event.preventDefault();
    const child = this.activeChild();
    if (!child) return;

    const trimmed = this.requestNotes().trim();
    if (trimmed.length < 10) {
      this.requestError.set(
        'Please include at least 10 characters explaining what you would like to discuss.',
      );
      this.requestSuccess.set(null);
      return;
    }

    const entry: LocalMeetingRequest = {
      id: `mtg-req-${Date.now()}`,
      childId: child.id,
      topic: this.requestTopic(),
      preferredWith: this.preferredWith(),
      preferredSlotLabel: this.preferredSlotLabel(),
      preferredMode: this.preferredMode(),
      notes: trimmed,
      createdAtLabel: 'Saved locally just now',
    };

    const next = [entry, ...this.requestsState()];
    this.requestsState.set(next);
    this.persistRequests(next);

    this.requestNotes.set('');
    this.requestError.set(null);
    this.requestSuccess.set(
      `Meeting request for ${child.firstName} saved locally for preview.`,
    );
  }

  removeMeetingRequest(requestId: string): void {
    const next = this.requestsState().filter((req) => req.id !== requestId);
    this.requestsState.set(next);
    this.persistRequests(next);
  }

  private syncUpcomingMeetingsCounts(): void {
    const overrides = this.overridesState();
    const childIds = new Set(PARENT_MEETINGS_DATA.map((m) => m.childId));
    for (const childId of childIds) {
      const confirmedCount = PARENT_MEETINGS_DATA.filter(
        (m) => m.childId === childId,
      ).filter((m) => (overrides[m.id] ?? m.status) === 'Confirmed').length;
      this.parentContext.updateUpcomingMeetingsCount(childId, confirmedCount);
    }
  }

  private restoreOverrides(): Record<string, MeetingStatus> {
    if (!isPlatformBrowser(this.platformId)) return {};
    try {
      return readMeetingOverrides(
        window.localStorage.getItem(PARENT_MEETINGS_OVERRIDES_STORAGE_KEY),
      );
    } catch {
      return {};
    }
  }

  private persistOverrides(data: Record<string, MeetingStatus>): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_MEETINGS_OVERRIDES_STORAGE_KEY,
        JSON.stringify(data),
      );
    } catch {
      // Safe fallback when storage is unavailable
    }
  }

  private restoreRequests(): LocalMeetingRequest[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      return readMeetingRequests(
        window.localStorage.getItem(PARENT_MEETING_REQUESTS_STORAGE_KEY),
      );
    } catch {
      return [];
    }
  }

  private persistRequests(data: LocalMeetingRequest[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_MEETING_REQUESTS_STORAGE_KEY,
        JSON.stringify(data),
      );
    } catch {
      // Safe fallback when storage is unavailable
    }
  }

  private restoreSupportAcks(): Record<string, boolean> {
    if (!isPlatformBrowser(this.platformId)) return {};
    try {
      return readSupportAckIds(
        window.localStorage.getItem(PARENT_SUPPORT_ACK_STORAGE_KEY),
      );
    } catch {
      return {};
    }
  }

  private persistSupportAcks(data: Record<string, boolean>): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_SUPPORT_ACK_STORAGE_KEY,
        JSON.stringify(data),
      );
    } catch {
      // Safe fallback when storage is unavailable
    }
  }
}
