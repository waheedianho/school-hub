import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { AuthStore } from '@school-hub/auth';
import { HeaderUser } from '@school-hub/layout';
import { DEFAULT_PARENT_PROFILE, LINKED_CHILDREN_DATA } from './parent.data';
import {
  LinkedChild,
  ParentPortalSelection,
  ParentProfile,
} from './parent.models';

export const PARENT_ACTIVE_CHILD_STORAGE_KEY =
  'school-hub:parent-active-child:v1';

/**
 * Parses and validates the persisted active child ID, returning `null` if
 * storage is missing, malformed, or references an unknown child.
 */
export function resolveStoredChildId(
  raw: string | null,
  children: readonly LinkedChild[],
): string | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<ParentPortalSelection> | string;
    const candidateId =
      typeof parsed === 'string'
        ? parsed
        : parsed && typeof parsed.activeChildId === 'string'
          ? parsed.activeChildId
          : null;

    if (!candidateId) {
      return null;
    }

    return children.some((child) => child.id === candidateId)
      ? candidateId
      : null;
  } catch {
    return null;
  }
}

/**
 * Shared Parent portal context managing linked children, the active child
 * selection, guardian identity, and SSR-safe browser persistence.
 */
@Injectable({ providedIn: 'root' })
export class ParentContextStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly authStore = inject(AuthStore);

  private readonly childrenState = signal<LinkedChild[]>(LINKED_CHILDREN_DATA);
  private readonly activeChildIdState = signal<string>(
    this.restoreInitialChildId(),
  );
  private readonly persistentState = signal<boolean>(true);

  readonly children = this.childrenState.asReadonly();
  readonly isPersistent = this.persistentState.asReadonly();

  readonly activeChildId = computed(() => {
    const list = this.childrenState();
    const currentId = this.activeChildIdState();
    if (list.some((child) => child.id === currentId)) {
      return currentId;
    }
    return list[0]?.id ?? '';
  });

  readonly activeChild = computed<LinkedChild | null>(() => {
    const list = this.childrenState();
    const targetId = this.activeChildId();
    return list.find((child) => child.id === targetId) ?? list[0] ?? null;
  });

  readonly hasMultipleChildren = computed(
    () => this.childrenState().length > 1,
  );

  readonly profile = computed<ParentProfile>(() => {
    const user = this.authStore.user();
    if (!user) {
      return DEFAULT_PARENT_PROFILE;
    }
    return {
      ...DEFAULT_PARENT_PROFILE,
      id: user.id || DEFAULT_PARENT_PROFILE.id,
      name: user.name || DEFAULT_PARENT_PROFILE.name,
      email: user.email || DEFAULT_PARENT_PROFILE.email,
      avatarUrl: user.avatarUrl || DEFAULT_PARENT_PROFILE.avatarUrl,
      schoolId: user.schoolId || DEFAULT_PARENT_PROFILE.schoolId,
      schoolName:
        this.authStore.schoolName() ?? DEFAULT_PARENT_PROFILE.schoolName,
    };
  });

  readonly headerUser = computed<HeaderUser>(() => {
    const parentProfile = this.profile();
    return {
      name: parentProfile.name,
      role: 'Parent / Guardian',
      avatarUrl: parentProfile.avatarUrl,
      profileRoute: '/parent/profile',
      settingsRoute: '/parent/settings',
    };
  });

  readonly totalUnreadMessages = computed(() =>
    this.childrenState().reduce(
      (sum, child) => sum + child.unreadMessagesCount,
      0,
    ),
  );

  readonly totalPendingConsents = computed(() =>
    this.childrenState().reduce(
      (sum, child) => sum + child.pendingConsentsCount,
      0,
    ),
  );

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const handleStorage = (event: StorageEvent) => {
        if (
          event.key === PARENT_ACTIVE_CHILD_STORAGE_KEY ||
          event.key === null
        ) {
          const nextId = resolveStoredChildId(
            this.safeReadStorage(),
            this.childrenState(),
          );
          if (nextId) {
            this.activeChildIdState.set(nextId);
          }
        }
      };

      window.addEventListener('storage', handleStorage);
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('storage', handleStorage);
      });
    }
  }

  /**
   * Switches the active linked child if the ID exists in the guardian's list.
   */
  selectChild(childId: string): boolean {
    const exists = this.childrenState().some((child) => child.id === childId);
    if (!exists) {
      return false;
    }

    this.activeChildIdState.set(childId);
    this.persistActiveChildId(childId);
    return true;
  }

  /**
   * Synchronizes unread message counts for a linked child across layout badges.
   */
  updateUnreadMessagesCount(childId: string, unreadCount: number): void {
    const clamped = Math.max(0, Math.floor(unreadCount));
    this.childrenState.update((list) =>
      list.map((child) =>
        child.id === childId
          ? { ...child, unreadMessagesCount: clamped }
          : child,
      ),
    );
  }

  /**
   * Synchronizes pending consent counts for a linked child across layout badges.
   */
  updatePendingConsentsCount(childId: string, pendingCount: number): void {
    const clamped = Math.max(0, Math.floor(pendingCount));
    this.childrenState.update((list) =>
      list.map((child) =>
        child.id === childId
          ? { ...child, pendingConsentsCount: clamped }
          : child,
      ),
    );
  }

  /**
   * Synchronizes upcoming meeting counts for a linked child across portal views.
   */
  updateUpcomingMeetingsCount(childId: string, upcomingCount: number): void {
    const clamped = Math.max(0, Math.floor(upcomingCount));
    this.childrenState.update((list) =>
      list.map((child) =>
        child.id === childId
          ? { ...child, upcomingMeetingsCount: clamped }
          : child,
      ),
    );
  }

  private restoreInitialChildId(): string {
    const fallbackId = LINKED_CHILDREN_DATA[0]?.id ?? '';
    if (!isPlatformBrowser(this.platformId)) {
      return fallbackId;
    }

    const raw = this.safeReadStorage();
    const resolved = resolveStoredChildId(raw, LINKED_CHILDREN_DATA);
    if (raw && !resolved) {
      this.safeRemoveStorage();
    }
    return resolved ?? fallbackId;
  }

  private safeReadStorage(): string | null {
    try {
      return window.localStorage.getItem(PARENT_ACTIVE_CHILD_STORAGE_KEY);
    } catch {
      this.persistentState.set(false);
      return null;
    }
  }

  private safeRemoveStorage(): void {
    try {
      window.localStorage.removeItem(PARENT_ACTIVE_CHILD_STORAGE_KEY);
    } catch {
      this.persistentState.set(false);
    }
  }

  private persistActiveChildId(childId: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      const payload: ParentPortalSelection = {
        version: 1,
        activeChildId: childId,
      };
      window.localStorage.setItem(
        PARENT_ACTIVE_CHILD_STORAGE_KEY,
        JSON.stringify(payload),
      );
      this.persistentState.set(true);
    } catch {
      this.persistentState.set(false);
    }
  }
}
