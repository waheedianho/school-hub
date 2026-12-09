import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ParentContextStore } from '../data/parent-context.store';
import { LINKED_CHILDREN_DATA } from '../data/parent.data';
import { ParentDashboardComponent } from './parent-dashboard';

describe('ParentDashboardComponent', () => {
  let fixture: ComponentFixture<ParentDashboardComponent>;
  let store: ParentContextStore;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentDashboardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(ParentContextStore);
    fixture = TestBed.createComponent(ParentDashboardComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('renders KPIs, subject overview, consents, and notices for the active child', () => {
    const text = fixture.nativeElement.textContent;
    const firstChild = LINKED_CHILDREN_DATA[0];

    expect(text).toContain(`${firstChild.averageScore}%`);
    expect(text).toContain(`${firstChild.attendanceRate}%`);
    expect(text).toContain(`${firstChild.firstName}’s Performance Trend`);
    expect(text).toContain('JSS 1 Mathematics Remediation Clinic Consent');
    expect(text).toContain('Maths Support Check-In');
  });

  it('updates all dashboard sections when the active child switches', () => {
    const secondChild = LINKED_CHILDREN_DATA[1];
    store.selectChild(secondChild.id);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain(`${secondChild.averageScore}%`);
    expect(text).toContain(`${secondChild.attendanceRate}%`);
    expect(text).toContain(`${secondChild.firstName}’s Performance Trend`);
    expect(text).toContain(
      `All parental consents for ${secondChild.firstName} are up to date.`,
    );
    expect(text).toContain('Integrated Science');
  });
});
