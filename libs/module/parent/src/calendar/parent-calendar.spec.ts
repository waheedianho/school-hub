import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ParentContextStore } from '../data/parent-context.store';
import {
  PARENT_CALENDAR_REMINDERS_STORAGE_KEY,
  ParentCalendarComponent,
} from './parent-calendar';

describe('ParentCalendarComponent', () => {
  let fixture: ComponentFixture<ParentCalendarComponent>;
  let component: ParentCalendarComponent;
  let store: ParentContextStore;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentCalendarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(ParentContextStore);
    fixture = TestBed.createComponent(ParentCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('scopes events to the active child and filters by month and selected date', () => {
    expect(
      component
        .filteredEvents()
        .some((ev) => ev.title.includes('Maths Support Check-In')),
    ).toBe(true);

    component.onDaySelected('2025-05-30');
    fixture.detectChanges();
    expect(component.filteredEvents().length).toBe(1);
    expect(component.filteredEvents()[0]?.title).toContain(
      'PTA General Meeting',
    );

    component.clearDaySelection();
    component.selectQuickMonth('2025-06');
    store.selectChild('lrn-014');
    fixture.detectChanges();

    expect(
      component
        .filteredEvents()
        .some((ev) => ev.title.includes('JSS 3 BECE & Mock Examination')),
    ).toBe(true);
    expect(
      component
        .filteredEvents()
        .some((ev) => ev.title.includes('Science Discovery Centre Field Trip')),
    ).toBe(false);
  });

  it('validates and persists personal device reminders safely', () => {
    component.reminderTitle.set('abc');
    component.submitReminder(new Event('submit'));
    expect(component.reminderError()).toContain('at least 4 characters');

    component.reminderDate.set('2025-05-29');
    component.reminderTitle.set('Pack geometry set for CA week');
    component.reminderNote.set('Check compass and ruler');
    component.submitReminder(new Event('submit'));
    fixture.detectChanges();

    expect(component.reminderError()).toBeNull();
    expect(component.childReminders().length).toBe(1);
    expect(
      window.localStorage.getItem(PARENT_CALENDAR_REMINDERS_STORAGE_KEY),
    ).toContain('Pack geometry set');
  });

  it('recovers safely when stored reminder JSON is corrupted', async () => {
    TestBed.resetTestingModule();
    window.localStorage.setItem(
      PARENT_CALENDAR_REMINDERS_STORAGE_KEY,
      '{corrupt',
    );

    await TestBed.configureTestingModule({
      imports: [ParentCalendarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const recovered = TestBed.createComponent(ParentCalendarComponent);
    recovered.detectChanges();
    await recovered.whenStable();

    expect(recovered.componentInstance.childReminders().length).toBe(0);
    expect(recovered.componentInstance.filteredEvents().length).toBeGreaterThan(
      0,
    );
  });
});
