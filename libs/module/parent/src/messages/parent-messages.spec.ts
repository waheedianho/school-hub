import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ParentContextStore } from '../data/parent-context.store';
import { LINKED_CHILDREN_DATA } from '../data/parent.data';
import {
  PARENT_MESSAGES_STORAGE_KEY,
  ParentMessagesComponent,
} from './parent-messages';

describe('ParentMessagesComponent', () => {
  let fixture: ComponentFixture<ParentMessagesComponent>;
  let component: ParentMessagesComponent;
  let store: ParentContextStore;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentMessagesComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(ParentContextStore);
    fixture = TestBed.createComponent(ParentMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('shows child threads, marks read on selection, and updates ParentContextStore unread count', () => {
    expect(store.activeChild()?.unreadMessagesCount).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Mrs. Fatima Yusuf');

    component.markThreadRead('pconv-002-1');
    fixture.detectChanges();

    expect(store.activeChild()?.unreadMessagesCount).toBe(0);
    expect(window.localStorage.getItem(PARENT_MESSAGES_STORAGE_KEY)).toContain(
      'pconv-002-1',
    );
  });

  it('appends local replies, persists them, and switches threads per child', () => {
    component.sendMessage('We will practise the fraction problems tonight.');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'We will practise the fraction problems tonight.',
    );
    expect(window.localStorage.getItem(PARENT_MESSAGES_STORAGE_KEY)).toContain(
      'We will practise the fraction problems tonight.',
    );

    store.selectChild(LINKED_CHILDREN_DATA[1].id);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Mrs. Adesina M.');
  });
});
