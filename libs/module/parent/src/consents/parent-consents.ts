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
  DashboardCardComponent,
  FilterTab,
  FilterTabsComponent,
  StatusBadgeComponent,
  SummaryStatComponent,
  UiTone,
} from '@school-hub/ui-elements';
import {
  PARENT_CONSENTS_DATA,
  SCHOOL_SAFEGUARDING_CONTACT,
  SCHOOL_SAFEGUARDING_POLICIES,
} from '../data/parent-consents.data';
import {
  ConsentStatus,
  ParentConsentItem,
  ParentSafeguardingLog,
  SafeguardingConcernCategory,
} from '../data/parent-consents.models';
import { ParentContextStore } from '../data/parent-context.store';

export const PARENT_CONSENTS_STORAGE_KEY = 'school-hub:parent-consents:v1';
export const PARENT_SAFEGUARDING_NOTES_STORAGE_KEY =
  'school-hub:parent-safeguarding-notes:v1';

type ConsentFilterId = 'all' | ConsentStatus;

interface StoredConsentOverride {
  status: ConsentStatus;
  updatedLabel: string;
}

function readConsentOverrides(
  raw: string | null,
): Record<string, StoredConsentOverride> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const valid: Record<string, StoredConsentOverride> = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (
        entry &&
        typeof entry === 'object' &&
        ((entry as StoredConsentOverride).status === 'Pending' ||
          (entry as StoredConsentOverride).status === 'Granted' ||
          (entry as StoredConsentOverride).status === 'Withdrawn') &&
        typeof (entry as StoredConsentOverride).updatedLabel === 'string'
      ) {
        valid[id] = entry as StoredConsentOverride;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function readSafeguardingLogs(raw: string | null): ParentSafeguardingLog[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ParentSafeguardingLog =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ParentSafeguardingLog).id === 'string' &&
        typeof (item as ParentSafeguardingLog).childId === 'string' &&
        typeof (item as ParentSafeguardingLog).details === 'string',
    );
  } catch {
    return [];
  }
}

@Component({
  selector: 'school-hub-parent-consents',
  standalone: true,
  imports: [
    RouterLink,
    SummaryStatComponent,
    FilterTabsComponent,
    DashboardCardComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './parent-consents.html',
  styleUrl: './parent-consents.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentConsentsComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly parentContext = inject(ParentContextStore);

  readonly statusFilter = signal<ConsentFilterId>('all');
  readonly expandedId = signal<string | null>(null);
  readonly consentNotice = signal<string | null>(null);

  readonly concernCategory = signal<SafeguardingConcernCategory>(
    'Consent / Privacy Question',
  );
  readonly concernDetails = signal<string>('');
  readonly concernError = signal<string | null>(null);
  readonly concernSuccess = signal<string | null>(null);

  private readonly overridesState = signal<
    Record<string, StoredConsentOverride>
  >(this.restoreOverrides());
  private readonly safeguardingLogsState = signal<ParentSafeguardingLog[]>(
    this.restoreLogs(),
  );

  readonly safeguardingContact = SCHOOL_SAFEGUARDING_CONTACT;
  readonly safeguardingPolicies = SCHOOL_SAFEGUARDING_POLICIES;
  readonly concernCategories: readonly SafeguardingConcernCategory[] = [
    'Consent / Privacy Question',
    'Communication Concern',
    'Bullying & Peer Safety',
    'General Welfare',
  ];

  readonly activeChild = this.parentContext.activeChild;

  readonly childConsents = computed<ParentConsentItem[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    const overrides = this.overridesState();

    return PARENT_CONSENTS_DATA.filter((item) => item.childId === childId).map(
      (item) => {
        const override = overrides[item.id];
        if (!override) return item;
        return {
          ...item,
          status: override.status,
          dueOrUpdatedLabel: override.updatedLabel,
        };
      },
    );
  });

  readonly filterTabs = computed<FilterTab[]>(() => {
    const items = this.childConsents();
    const count = (status: ConsentStatus) =>
      items.filter((i) => i.status === status).length;
    return [
      { id: 'all', label: 'All', count: items.length },
      { id: 'Pending', label: 'Pending', count: count('Pending') },
      { id: 'Granted', label: 'Granted', count: count('Granted') },
      { id: 'Withdrawn', label: 'Withdrawn', count: count('Withdrawn') },
    ];
  });

  readonly filteredConsents = computed<ParentConsentItem[]>(() => {
    const filter = this.statusFilter();
    const items = this.childConsents();
    if (filter === 'all') return items;
    return items.filter((item) => item.status === filter);
  });

  readonly pendingCount = computed(
    () =>
      this.childConsents().filter((item) => item.status === 'Pending').length,
  );

  readonly grantedCount = computed(
    () =>
      this.childConsents().filter((item) => item.status === 'Granted').length,
  );

  readonly withdrawnCount = computed(
    () =>
      this.childConsents().filter((item) => item.status === 'Withdrawn').length,
  );

  readonly childConcernLogs = computed(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return this.safeguardingLogsState().filter(
      (log) => log.childId === childId,
    );
  });

  constructor() {
    this.syncPendingConsentCounts();
  }

  statusTone(status: ConsentStatus): UiTone {
    if (status === 'Granted') return 'green';
    if (status === 'Pending') return 'orange';
    return 'red';
  }

  onFilterChanged(next: string): void {
    this.statusFilter.set(next as ConsentFilterId);
  }

  toggleTerms(consentId: string): void {
    this.expandedId.set(this.expandedId() === consentId ? null : consentId);
  }

  updateConsentStatus(consentId: string, status: ConsentStatus): void {
    const dateLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const verb = status === 'Granted' ? 'Granted' : 'Withdrawn / Declined';
    const next = {
      ...this.overridesState(),
      [consentId]: {
        status,
        updatedLabel: `${verb} on this device (${dateLabel})`,
      },
    };
    this.overridesState.set(next);
    this.persistOverrides(next);
    this.syncPendingConsentCounts();
    this.consentNotice.set(
      `Consent preference saved on this device (${verb}). Server sync requires a connected safeguarding API.`,
    );
  }

  onConcernCategoryChange(event: Event): void {
    this.concernCategory.set(
      (event.target as HTMLSelectElement).value as SafeguardingConcernCategory,
    );
  }

  onConcernDetailsInput(event: Event): void {
    this.concernDetails.set((event.target as HTMLTextAreaElement).value);
    this.concernError.set(null);
  }

  submitConcern(event: Event): void {
    event.preventDefault();
    const child = this.activeChild();
    const details = this.concernDetails().trim();
    if (!child) return;

    if (details.length < 10) {
      this.concernError.set(
        'Please provide at least 10 characters describing your concern.',
      );
      return;
    }

    const entry: ParentSafeguardingLog = {
      id: `sg-${Date.now()}`,
      childId: child.id,
      category: this.concernCategory(),
      details,
      loggedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const next = [entry, ...this.safeguardingLogsState()];
    this.safeguardingLogsState.set(next);
    this.persistLogs(next);
    this.concernDetails.set('');
    this.concernError.set(null);
    this.concernSuccess.set(
      'Safeguarding note saved locally on this device for preview.',
    );
  }

  removeConcern(logId: string): void {
    const next = this.safeguardingLogsState().filter(
      (item) => item.id !== logId,
    );
    this.safeguardingLogsState.set(next);
    this.persistLogs(next);
  }

  private syncPendingConsentCounts(): void {
    const overrides = this.overridesState();
    const counts = new Map<string, number>();

    for (const item of PARENT_CONSENTS_DATA) {
      const effectiveStatus = overrides[item.id]?.status ?? item.status;
      const current = counts.get(item.childId) ?? 0;
      counts.set(
        item.childId,
        current + (effectiveStatus === 'Pending' ? 1 : 0),
      );
    }

    for (const [childId, count] of counts.entries()) {
      this.parentContext.updatePendingConsentsCount(childId, count);
    }
  }

  private restoreOverrides(): Record<string, StoredConsentOverride> {
    if (!isPlatformBrowser(this.platformId)) return {};
    try {
      return readConsentOverrides(
        window.localStorage.getItem(PARENT_CONSENTS_STORAGE_KEY),
      );
    } catch {
      return {};
    }
  }

  private persistOverrides(map: Record<string, StoredConsentOverride>): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_CONSENTS_STORAGE_KEY,
        JSON.stringify(map),
      );
    } catch {
      // Ignore storage failures safely.
    }
  }

  private restoreLogs(): ParentSafeguardingLog[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      return readSafeguardingLogs(
        window.localStorage.getItem(PARENT_SAFEGUARDING_NOTES_STORAGE_KEY),
      );
    } catch {
      return [];
    }
  }

  private persistLogs(logs: ParentSafeguardingLog[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_SAFEGUARDING_NOTES_STORAGE_KEY,
        JSON.stringify(logs),
      );
    } catch {
      // Ignore storage failures safely.
    }
  }
}
