import { DOCUMENT, isPlatformBrowser } from '@angular/common';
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
  FilterTab,
  FilterTabsComponent,
  StatusBadgeComponent,
  downloadTextFile,
} from '@school-hub/ui-elements';
import { map } from 'rxjs';
import { PARENT_ANNOUNCEMENTS_DATA } from '../data/parent-communication.data';
import {
  AnnouncementCategory,
  ParentAnnouncementItem,
} from '../data/parent-communication.models';
import { ParentContextStore } from '../data/parent-context.store';

export const PARENT_ANNOUNCEMENTS_STORAGE_KEY =
  'school-hub:parent-announcements:v1';

type CategoryFilterId = 'all' | AnnouncementCategory;

function readStoredIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

@Component({
  selector: 'school-hub-parent-announcements',
  standalone: true,
  imports: [
    RouterLink,
    FilterTabsComponent,
    DashboardCardComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './parent-announcements.html',
  styleUrl: './parent-announcements.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentAnnouncementsComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly parentContext = inject(ParentContextStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categoryFilter = signal<CategoryFilterId>('all');
  readonly searchQuery = signal<string>('');
  readonly readIds = signal<string[]>(this.restoreReadIds());
  readonly downloadNotice = signal<string | null>(null);

  private readonly announcementParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('noticeId'))),
    { initialValue: null },
  );

  readonly activeChild = this.parentContext.activeChild;

  readonly childAnnouncements = computed<ParentAnnouncementItem[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return PARENT_ANNOUNCEMENTS_DATA.filter(
      (item) => item.childIds === 'all' || item.childIds.includes(childId),
    );
  });

  readonly categoryTabs = computed<FilterTab[]>(() => {
    const items = this.childAnnouncements();
    const categories: AnnouncementCategory[] = [
      'Academics',
      'Attendance',
      'Events',
      'General',
      'Emergency',
    ];
    return [
      { id: 'all', label: 'All', count: items.length },
      ...categories
        .map((category) => ({
          id: category,
          label: category,
          count: items.filter((i) => i.category === category).length,
        }))
        .filter((tab) => tab.count > 0),
    ];
  });

  readonly filteredAnnouncements = computed<ParentAnnouncementItem[]>(() => {
    const category = this.categoryFilter();
    const query = this.searchQuery().trim().toLowerCase();

    return this.childAnnouncements().filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (
        query &&
        !item.title.toLowerCase().includes(query) &&
        !item.summary.toLowerCase().includes(query) &&
        !item.sentBy.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  });

  readonly selectedAnnouncement = computed<ParentAnnouncementItem | null>(
    () => {
      const list = this.filteredAnnouncements();
      if (list.length === 0) return null;
      const requested = this.announcementParam();
      if (requested) {
        const matched = list.find((item) => item.id === requested);
        if (matched) return matched;
      }
      return list[0];
    },
  );

  readonly unreadCount = computed(() => {
    const read = new Set(this.readIds());
    return this.childAnnouncements().filter((item) => !read.has(item.id))
      .length;
  });

  onCategoryChanged(category: string): void {
    this.categoryFilter.set(category as CategoryFilterId);
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  selectAnnouncement(noticeId: string): void {
    this.downloadNotice.set(null);
    this.markRead(noticeId);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { noticeId },
      queryParamsHandling: 'merge',
    });
  }

  markRead(noticeId: string): void {
    const current = this.readIds();
    if (current.includes(noticeId)) return;
    const next = [...current, noticeId];
    this.readIds.set(next);
    this.persistReadIds(next);
  }

  markAllRead(): void {
    const merged = Array.from(
      new Set([
        ...this.readIds(),
        ...this.childAnnouncements().map((item) => item.id),
      ]),
    );
    this.readIds.set(merged);
    this.persistReadIds(merged);
  }

  isRead(noticeId: string): boolean {
    return this.readIds().includes(noticeId);
  }

  downloadAttachment(item: ParentAnnouncementItem): void {
    if (
      !isPlatformBrowser(this.platformId) ||
      !item.attachmentName ||
      !item.attachmentContent
    ) {
      return;
    }

    const ok = downloadTextFile(
      this.document,
      item.attachmentName,
      item.attachmentContent,
    );
    if (ok) {
      this.downloadNotice.set(`Downloaded ${item.attachmentName}.`);
    }
  }

  private restoreReadIds(): string[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      return readStoredIds(
        window.localStorage.getItem(PARENT_ANNOUNCEMENTS_STORAGE_KEY),
      );
    } catch {
      return [];
    }
  }

  private persistReadIds(ids: string[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_ANNOUNCEMENTS_STORAGE_KEY,
        JSON.stringify(ids),
      );
    } catch {
      // Ignore storage failures safely.
    }
  }
}
