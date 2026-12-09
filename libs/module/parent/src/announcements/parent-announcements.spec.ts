import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ParentContextStore } from '../data/parent-context.store';
import { LINKED_CHILDREN_DATA } from '../data/parent.data';
import {
  PARENT_ANNOUNCEMENTS_STORAGE_KEY,
  ParentAnnouncementsComponent,
} from './parent-announcements';

describe('ParentAnnouncementsComponent', () => {
  let fixture: ComponentFixture<ParentAnnouncementsComponent>;
  let component: ParentAnnouncementsComponent;
  let store: ParentContextStore;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentAnnouncementsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(ParentContextStore);
    fixture = TestBed.createComponent(ParentAnnouncementsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('filters circulars by linked child and category and tracks read status locally', () => {
    expect(fixture.nativeElement.textContent).toContain(
      'JSS 1 Mathematics Remediation Clinic Consent',
    );
    expect(component.unreadCount()).toBeGreaterThan(0);

    component.markAllRead();
    fixture.detectChanges();
    expect(component.unreadCount()).toBe(0);
    expect(
      window.localStorage.getItem(PARENT_ANNOUNCEMENTS_STORAGE_KEY),
    ).toContain('ann-p-1');

    component.onCategoryChanged('Events');
    fixture.detectChanges();
    expect(component.filteredAnnouncements().length).toBe(1);
    expect(component.filteredAnnouncements()[0].id).toBe('ann-p-3');
  });

  it('shows child-targeted notices when switching linked children', () => {
    store.selectChild(LINKED_CHILDREN_DATA[1].id);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'JSS 3 BECE & Mock Readiness Briefing',
    );
    expect(fixture.nativeElement.textContent).not.toContain(
      'JSS 1 Mathematics Remediation Clinic Consent',
    );
  });
});
