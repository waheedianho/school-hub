import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ParentContextStore } from '../data/parent-context.store';
import { LINKED_CHILDREN_DATA } from '../data/parent.data';
import {
  PARENT_ABSENCE_NOTICES_STORAGE_KEY,
  ParentAttendanceComponent,
} from './parent-attendance';

describe('ParentAttendanceComponent', () => {
  let fixture: ComponentFixture<ParentAttendanceComponent>;
  let component: ParentAttendanceComponent;
  let store: ParentContextStore;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentAttendanceComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(ParentContextStore);
    fixture = TestBed.createComponent(ParentAttendanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('displays attendance rate, timetable, and filters logs by status', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain(`${LINKED_CHILDREN_DATA[0].attendanceRate}%`);
    expect(text).toContain('Mathematics (Fractions & Ratios Revision)');

    component.onLogFilterChanged('Absent');
    fixture.detectChanges();
    expect(component.filteredLogs().length).toBe(2);
    expect(
      component.filteredLogs().every((entry) => entry.status === 'Absent'),
    ).toBe(true);
  });

  it('validates and persists absence notices locally per child', () => {
    component.noticeNotes.set('abc');
    component.submitAbsenceNotice(new Event('submit'));
    expect(component.formError()).toContain('at least 5 characters');

    component.noticeNotes.set('Pediatric checkup at 9 AM');
    component.submitAbsenceNotice(new Event('submit'));
    fixture.detectChanges();

    expect(component.formError()).toBeNull();
    expect(component.childNotices().length).toBe(1);
    expect(
      window.localStorage.getItem(PARENT_ABSENCE_NOTICES_STORAGE_KEY),
    ).toContain('Pediatric checkup at 9 AM');

    store.selectChild(LINKED_CHILDREN_DATA[1].id);
    fixture.detectChanges();
    expect(component.childNotices().length).toBe(0);
  });
});
