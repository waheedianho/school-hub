import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ParentContextStore } from '../data/parent-context.store';
import {
  PARENT_MEETINGS_OVERRIDES_STORAGE_KEY,
  PARENT_MEETING_REQUESTS_STORAGE_KEY,
  PARENT_SUPPORT_ACK_STORAGE_KEY,
  ParentMeetingsComponent,
} from './parent-meetings';

describe('ParentMeetingsComponent', () => {
  let fixture: ComponentFixture<ParentMeetingsComponent>;
  let component: ParentMeetingsComponent;
  let store: ParentContextStore;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentMeetingsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(ParentContextStore);
    fixture = TestBed.createComponent(ParentMeetingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('confirms meetings locally, syncs upcomingMeetingsCount, and switches child data', () => {
    expect(component.confirmedMeetingsCount()).toBe(1);
    expect(component.pendingResponseCount()).toBe(1);
    expect(store.activeChild()?.upcomingMeetingsCount).toBe(1);

    component.updateMeetingStatus('mtg-002-2', 'Confirmed');
    fixture.detectChanges();

    expect(component.confirmedMeetingsCount()).toBe(2);
    expect(component.pendingResponseCount()).toBe(0);
    expect(store.activeChild()?.upcomingMeetingsCount).toBe(2);
    expect(
      window.localStorage.getItem(PARENT_MEETINGS_OVERRIDES_STORAGE_KEY),
    ).toContain('Confirmed');

    store.selectChild('lrn-014');
    fixture.detectChanges();

    expect(component.confirmedMeetingsCount()).toBe(0);
    expect(component.childSupportPlans()[0]?.title).toContain(
      'JSS 3 Mathematics',
    );
  });

  it('validates meeting requests, persists them locally, and saves support plan acknowledgement', () => {
    component.requestNotes.set('short');
    component.submitMeetingRequest(new Event('submit'));
    expect(component.requestError()).toContain('at least 10 characters');

    component.requestNotes.set(
      'Please review Daniel’s word-problem pacing strategies before Term 3 exams.',
    );
    component.submitMeetingRequest(new Event('submit'));
    component.toggleSupportPlanAck('sup-002-1');
    fixture.detectChanges();

    expect(component.requestError()).toBeNull();
    expect(component.childRequests().length).toBe(1);
    expect(component.isPlanAcknowledged('sup-002-1')).toBe(true);
    expect(
      window.localStorage.getItem(PARENT_MEETING_REQUESTS_STORAGE_KEY),
    ).toContain('word-problem pacing');
    expect(
      window.localStorage.getItem(PARENT_SUPPORT_ACK_STORAGE_KEY),
    ).toContain('sup-002-1');
  });

  it('recovers safely when stored meeting state is malformed JSON', async () => {
    TestBed.resetTestingModule();
    window.localStorage.setItem(
      PARENT_MEETINGS_OVERRIDES_STORAGE_KEY,
      '{bad-json',
    );
    window.localStorage.setItem(
      PARENT_MEETING_REQUESTS_STORAGE_KEY,
      'not-an-array',
    );
    window.localStorage.setItem(PARENT_SUPPORT_ACK_STORAGE_KEY, 'null');

    await TestBed.configureTestingModule({
      imports: [ParentMeetingsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const recovered = TestBed.createComponent(ParentMeetingsComponent);
    recovered.detectChanges();
    await recovered.whenStable();

    expect(recovered.componentInstance.confirmedMeetingsCount()).toBe(1);
    expect(recovered.componentInstance.childRequests().length).toBe(0);
    expect(recovered.componentInstance.isPlanAcknowledged('sup-002-1')).toBe(
      false,
    );
  });
});
