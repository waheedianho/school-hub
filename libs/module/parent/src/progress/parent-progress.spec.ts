import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ParentContextStore } from '../data/parent-context.store';
import { LINKED_CHILDREN_DATA } from '../data/parent.data';
import { ParentProgressComponent } from './parent-progress';

describe('ParentProgressComponent', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ParentProgressComponent],
      providers: [
        provideRouter([
          { path: 'progress', component: ParentProgressComponent },
          { path: 'reports', component: ParentProgressComponent },
          { path: 'messages', component: ParentProgressComponent },
        ]),
      ],
    }).compileComponents();
  });

  it('renders all subjects for the active child and updates when switching children', async () => {
    const store = TestBed.inject(ParentContextStore);
    const fixture: ComponentFixture<ParentProgressComponent> =
      TestBed.createComponent(ParentProgressComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain(
      'Subject Mastery Breakdown',
    );
    expect(fixture.nativeElement.textContent).toContain('Basic Science');

    store.selectChild(LINKED_CHILDREN_DATA[1].id);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Integrated Science');
    expect(fixture.nativeElement.textContent).toContain('Civic Education');
  });

  it('respects valid subject query parameter and ignores unknown values safely', async () => {
    const harness = await RouterTestingHarness.create(
      '/progress?subject=mathematics',
    );
    expect(harness.routeNativeElement?.textContent).toContain(
      'Mathematics Topic Mastery',
    );
    expect(harness.routeNativeElement?.textContent).toContain(
      'Mixed Operations Word Problems',
    );

    await harness.navigateByUrl('/progress?subject=nonexistent');
    expect(harness.routeNativeElement?.textContent).toContain(
      'Subject Mastery Breakdown',
    );
  });
});
