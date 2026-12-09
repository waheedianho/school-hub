import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ParentContextStore } from '../data/parent-context.store';
import { LINKED_CHILDREN_DATA } from '../data/parent.data';
import {
  PARENT_TASK_CHECKS_STORAGE_KEY,
  ParentAssignmentsComponent,
} from './parent-assignments';

describe('ParentAssignmentsComponent', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ParentAssignmentsComponent],
      providers: [
        provideRouter([
          { path: 'assignments', component: ParentAssignmentsComponent },
          { path: 'messages', component: ParentAssignmentsComponent },
        ]),
      ],
    }).compileComponents();
  });

  it('displays the active child tasks, filters by status, and saves local home-review checks', async () => {
    const store = TestBed.inject(ParentContextStore);
    const fixture: ComponentFixture<ParentAssignmentsComponent> =
      TestBed.createComponent(ParentAssignmentsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.duePendingCount()).toBe(3);
    expect(fixture.nativeElement.textContent).toContain(
      'Fractions & Word Problems Worksheet',
    );

    component.toggleCheckedAtHome();
    fixture.detectChanges();
    expect(component.isCheckedAtHome()).toBe(true);
    expect(
      window.localStorage.getItem(PARENT_TASK_CHECKS_STORAGE_KEY),
    ).toContain('tsk-002-1');

    component.onStatusChanged('Overdue');
    fixture.detectChanges();
    expect(component.filteredAssignments().length).toBe(1);
    expect(component.filteredAssignments()[0].id).toBe('tsk-002-3');

    store.selectChild(LINKED_CHILDREN_DATA[1].id);
    component.clearFilters();
    fixture.detectChanges();
    expect(component.duePendingCount()).toBe(1);
    expect(fixture.nativeElement.textContent).toContain(
      'Science Fair Lab Summary Sheet',
    );
  });

  it('opens the assignment targeted by taskId query param', async () => {
    const harness = await RouterTestingHarness.create(
      '/assignments?taskId=tsk-002-4',
    );
    expect(harness.routeNativeElement?.textContent).toContain(
      'States of Matter Lab Worksheet',
    );
    expect(harness.routeNativeElement?.textContent).toContain('16 / 20 (80%)');
  });
});
