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
import { ActivatedRoute, Router } from '@angular/router';
import {
  ChatMessage,
  ChatPanelComponent,
  DashboardCardComponent,
  FilterTab,
  FilterTabsComponent,
  StatusBadgeComponent,
  downloadTextFile,
} from '@school-hub/ui-elements';
import { map } from 'rxjs';
import {
  PARENT_CONVERSATION_ATTACHMENTS,
  PARENT_CONVERSATIONS_DATA,
  PARENT_MESSAGE_QUICK_TEMPLATES,
} from '../data/parent-communication.data';
import {
  ParentConversationThread,
  ParentConversationType,
} from '../data/parent-communication.models';
import { ParentContextStore } from '../data/parent-context.store';

export const PARENT_MESSAGES_STORAGE_KEY = 'school-hub:parent-messages:v1';

type ThreadFilterId = 'all' | 'unread' | ParentConversationType;

interface StoredThreadState {
  readIds: string[];
  appendedByThread: Record<string, ChatMessage[]>;
}

function readStoredThreadState(raw: string | null): StoredThreadState {
  if (!raw) return { readIds: [], appendedByThread: {} };
  try {
    const parsed = JSON.parse(raw) as Partial<StoredThreadState>;
    return {
      readIds: Array.isArray(parsed.readIds)
        ? parsed.readIds.filter((id): id is string => typeof id === 'string')
        : [],
      appendedByThread:
        parsed.appendedByThread && typeof parsed.appendedByThread === 'object'
          ? parsed.appendedByThread
          : {},
    };
  } catch {
    return { readIds: [], appendedByThread: {} };
  }
}

@Component({
  selector: 'school-hub-parent-messages',
  standalone: true,
  imports: [
    DashboardCardComponent,
    FilterTabsComponent,
    StatusBadgeComponent,
    ChatPanelComponent,
  ],
  templateUrl: './parent-messages.html',
  styleUrl: './parent-messages.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentMessagesComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly parentContext = inject(ParentContextStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly filter = signal<ThreadFilterId>('all');
  readonly searchQuery = signal<string>('');
  readonly draft = signal<string>('');
  readonly attachmentNotice = signal<string | null>(null);
  private readonly storedState = signal<StoredThreadState>(this.restoreState());
  private readonly reactionOverrides = signal<
    Record<string, ChatMessage['reactions']>
  >({});

  readonly quickTemplates = PARENT_MESSAGE_QUICK_TEMPLATES;

  private readonly threadParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('threadId'))),
    { initialValue: null },
  );

  readonly activeChild = this.parentContext.activeChild;
  readonly guardianName = computed(() => this.parentContext.profile().name);

  readonly childThreads = computed<ParentConversationThread[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    const state = this.storedState();
    const reactionMap = this.reactionOverrides();

    return PARENT_CONVERSATIONS_DATA.filter(
      (thread) => thread.childId === childId,
    ).map((thread) => {
      const appended = state.appendedByThread[thread.id] ?? [];
      const allMessages = [...thread.messages, ...appended].map((msg) => ({
        ...msg,
        reactions: reactionMap[msg.id] ?? msg.reactions,
      }));
      const isRead = state.readIds.includes(thread.id);
      const lastAppended = appended[appended.length - 1];

      return {
        ...thread,
        unreadCount: isRead ? 0 : thread.unreadCount,
        lastUpdated: lastAppended ? lastAppended.time : thread.lastUpdated,
        messages: allMessages,
      };
    });
  });

  readonly filterTabs = computed<FilterTab[]>(() => {
    const threads = this.childThreads();
    return [
      { id: 'all', label: 'All', count: threads.length },
      {
        id: 'unread',
        label: 'Unread',
        count: threads.filter((t) => t.unreadCount > 0).length,
      },
      {
        id: 'teacher',
        label: 'Teachers',
        count: threads.filter((t) => t.type === 'teacher').length,
      },
      {
        id: 'admin',
        label: 'Admin',
        count: threads.filter((t) => t.type === 'admin').length,
      },
    ];
  });

  readonly filteredThreads = computed<ParentConversationThread[]>(() => {
    const f = this.filter();
    const query = this.searchQuery().trim().toLowerCase();

    return this.childThreads().filter((thread) => {
      if (f === 'unread' && thread.unreadCount === 0) return false;
      if ((f === 'teacher' || f === 'admin') && thread.type !== f) return false;
      if (
        query &&
        !thread.name.toLowerCase().includes(query) &&
        !thread.subjectOrDepartment.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  });

  readonly selectedThread = computed<ParentConversationThread | null>(() => {
    const list = this.filteredThreads();
    if (list.length === 0) return null;
    const requested = this.threadParam();
    if (requested) {
      const matched = list.find((t) => t.id === requested);
      if (matched) return matched;
    }
    return list[0];
  });

  constructor() {
    this.syncChildUnreadCounts();
  }

  onFilterChanged(next: string): void {
    this.filter.set(next as ThreadFilterId);
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  selectThread(threadId: string): void {
    this.attachmentNotice.set(null);
    this.markThreadRead(threadId);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { threadId },
      queryParamsHandling: 'merge',
    });
  }

  markThreadRead(threadId: string): void {
    const state = this.storedState();
    if (state.readIds.includes(threadId)) return;

    const next: StoredThreadState = {
      ...state,
      readIds: [...state.readIds, threadId],
    };
    this.storedState.set(next);
    this.persistState(next);
    this.syncChildUnreadCounts();
  }

  applyQuickTemplate(text: string): void {
    this.draft.set(text);
  }

  sendMessage(rawText: string): void {
    const text = rawText.trim();
    const thread = this.selectedThread();
    if (!text || !thread) return;

    const initials = this.guardianName()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');

    const created: ChatMessage = {
      id: `pm-local-${Date.now()}`,
      name: this.guardianName(),
      initials: initials || 'PG',
      role: 'you',
      time: 'Just now (local)',
      text,
      reactions: [],
    };

    const state = this.storedState();
    const readIds = state.readIds.includes(thread.id)
      ? state.readIds
      : [...state.readIds, thread.id];

    const next: StoredThreadState = {
      readIds,
      appendedByThread: {
        ...state.appendedByThread,
        [thread.id]: [...(state.appendedByThread[thread.id] ?? []), created],
      },
    };
    this.storedState.set(next);
    this.persistState(next);
    this.draft.set('');
    this.syncChildUnreadCounts();
  }

  toggleReaction(event: { id: string; reaction: 'heart' | 'like' }): void {
    const thread = this.selectedThread();
    if (!thread) return;
    const message = thread.messages.find((m) => m.id === event.id);
    if (!message) return;

    const updated = message.reactions.map((item) => {
      if (item.id !== event.reaction) return item;
      const active = !item.active;
      return {
        ...item,
        active,
        count: Math.max(0, item.count + (active ? 1 : -1)),
      };
    });

    this.reactionOverrides.update((map) => ({
      ...map,
      [message.id]: updated,
    }));
  }

  downloadAttachment(attachmentId: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const attachment = PARENT_CONVERSATION_ATTACHMENTS[attachmentId];
    if (!attachment) return;

    const ok = downloadTextFile(
      this.document,
      attachment.filename,
      attachment.content,
    );
    if (ok) {
      this.attachmentNotice.set(`Downloaded ${attachment.filename}.`);
    }
  }

  lastMessagePreview(thread: ParentConversationThread): string {
    const last = thread.messages[thread.messages.length - 1];
    return last ? last.text : '';
  }

  private syncChildUnreadCounts(): void {
    const readIds = this.storedState().readIds;
    const counts = new Map<string, number>();

    for (const thread of PARENT_CONVERSATIONS_DATA) {
      const current = counts.get(thread.childId) ?? 0;
      const unread = readIds.includes(thread.id) ? 0 : thread.unreadCount;
      counts.set(thread.childId, current + unread);
    }

    for (const [childId, total] of counts.entries()) {
      this.parentContext.updateUnreadMessagesCount(childId, total);
    }
  }

  private restoreState(): StoredThreadState {
    if (!isPlatformBrowser(this.platformId)) {
      return { readIds: [], appendedByThread: {} };
    }
    try {
      return readStoredThreadState(
        window.localStorage.getItem(PARENT_MESSAGES_STORAGE_KEY),
      );
    } catch {
      return { readIds: [], appendedByThread: {} };
    }
  }

  private persistState(state: StoredThreadState): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_MESSAGES_STORAGE_KEY,
        JSON.stringify(state),
      );
    } catch {
      // Ignore storage failures safely.
    }
  }
}
