import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ParentContextStore } from '../data/parent-context.store';
import {
  PARENT_CONSENTS_STORAGE_KEY,
  PARENT_SAFEGUARDING_NOTES_STORAGE_KEY,
  ParentConsentsComponent,
} from './parent-consents';

describe('ParentConsentsComponent', () => {
  let fixture: ComponentFixture<ParentConsentsComponent>;
  let component: ParentConsentsComponent;
  let store: ParentContextStore;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentConsentsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(ParentContextStore);
    fixture = TestBed.createComponent(ParentConsentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('updates consent decisions locally and syncs pendingConsentsCount in ParentContextStore', () => {
    expect(component.pendingCount()).toBe(1);
    expect(store.activeChild()?.pendingConsentsCount).toBe(1);

    component.updateConsentStatus('con-002-1', 'Granted');
    fixture.detectChanges();

    expect(component.pendingCount()).toBe(0);
    expect(store.activeChild()?.pendingConsentsCount).toBe(0);
    expect(window.localStorage.getItem(PARENT_CONSENTS_STORAGE_KEY)).toContain(
      'Granted',
    );
  });

  it('validates and persists safeguarding concern notes locally', () => {
    component.concernDetails.set('short');
    component.submitConcern(new Event('submit'));
    expect(component.concernError()).toContain('at least 10 characters');

    component.concernDetails.set(
      'Please clarify pickup supervision after the Tuesday maths clinic.',
    );
    component.submitConcern(new Event('submit'));
    fixture.detectChanges();

    expect(component.concernError()).toBeNull();
    expect(component.childConcernLogs().length).toBe(1);
    expect(
      window.localStorage.getItem(PARENT_SAFEGUARDING_NOTES_STORAGE_KEY),
    ).toContain('pickup supervision');
  });
});
