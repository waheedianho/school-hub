import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  PARENT_ACTIVE_CHILD_STORAGE_KEY,
  ParentContextStore,
  resolveStoredChildId,
} from './parent-context.store';
import { LINKED_CHILDREN_DATA } from './parent.data';

describe('ParentContextStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function createStore(platform: 'browser' | 'server' = 'browser') {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: platform }],
    });
    return TestBed.inject(ParentContextStore);
  }

  it('defaults to the first linked child and switches cleanly', () => {
    const store = createStore('browser');
    expect(store.activeChild()?.id).toBe(LINKED_CHILDREN_DATA[0].id);
    expect(store.hasMultipleChildren()).toBe(true);

    const switched = store.selectChild(LINKED_CHILDREN_DATA[1].id);
    expect(switched).toBe(true);
    expect(store.activeChild()?.id).toBe(LINKED_CHILDREN_DATA[1].id);
    expect(
      window.localStorage.getItem(PARENT_ACTIVE_CHILD_STORAGE_KEY),
    ).toContain(LINKED_CHILDREN_DATA[1].id);
  });

  it('rejects unknown child IDs without changing the active child', () => {
    const store = createStore('browser');
    const initialId = store.activeChildId();

    expect(store.selectChild('unknown-child')).toBe(false);
    expect(store.activeChildId()).toBe(initialId);
  });

  it('recovers safely from corrupted storage and works under SSR server platform', () => {
    window.localStorage.setItem(
      PARENT_ACTIVE_CHILD_STORAGE_KEY,
      '{malformed-json',
    );
    const browserStore = createStore('browser');
    expect(browserStore.activeChild()?.id).toBe(LINKED_CHILDREN_DATA[0].id);
    expect(
      window.localStorage.getItem(PARENT_ACTIVE_CHILD_STORAGE_KEY),
    ).toBeNull();

    TestBed.resetTestingModule();
    const serverStore = createStore('server');
    expect(serverStore.activeChild()?.id).toBe(LINKED_CHILDREN_DATA[0].id);
  });

  it('validates stored child IDs via resolveStoredChildId', () => {
    expect(
      resolveStoredChildId(
        JSON.stringify({
          version: 1,
          activeChildId: LINKED_CHILDREN_DATA[1].id,
        }),
        LINKED_CHILDREN_DATA,
      ),
    ).toBe(LINKED_CHILDREN_DATA[1].id);
    expect(
      resolveStoredChildId(
        JSON.stringify({ version: 1, activeChildId: 'missing-id' }),
        LINKED_CHILDREN_DATA,
      ),
    ).toBeNull();
  });
});
