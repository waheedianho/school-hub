import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ParentLayoutComponent } from './parent-layout';
import { PARENT_PAGES } from './parent-pages.config';
import { parentRoutes } from './parent.routes';

describe('ParentLayoutComponent', () => {
  let component: ParentLayoutComponent;
  let fixture: ComponentFixture<ParentLayoutComponent>;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentLayoutComponent],
      providers: [provideRouter(parentRoutes)],
    }).compileComponents();

    fixture = TestBed.createComponent(ParentLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and render the page heading above the linked-child switcher bar', () => {
    expect(component).toBeTruthy();
    const header = fixture.nativeElement.querySelector('.parent-page-header');
    const switcher = fixture.nativeElement.querySelector(
      'school-hub-parent-child-switcher',
    );
    expect(header).toBeTruthy();
    expect(switcher).toBeTruthy();
    expect(header.querySelector('h1')?.textContent?.trim()).toBe(
      PARENT_PAGES[0].label,
    );
    expect(
      Boolean(
        header.compareDocumentPosition(switcher) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
  });

  it('should provide all parent sidebar items prefixed with /parent/', () => {
    const sections = component.sidebarSections();
    expect(sections.length).toBe(1);
    expect(sections[0].heading).toBe('Parent / Guardian');
    expect(sections[0].items.length).toBe(PARENT_PAGES.length);

    sections[0].items.forEach((item, index) => {
      expect(item.route).toBe(`/parent/${PARENT_PAGES[index].path}`);
    });
  });

  it('should configure parent header user profile and settings routes', () => {
    const user = component.headerUser();
    expect(user.role).toBe('Parent / Guardian');
    expect(user.profileRoute).toBe('/parent/profile');
    expect(user.settingsRoute).toBe('/parent/settings');
  });

  it('updates the layout heading and description when navigating to a child page', async () => {
    const harness = await RouterTestingHarness.create('/messages');
    const title =
      harness.routeNativeElement?.querySelector(
        '#parent-page-title',
      )?.textContent;
    const description = harness.routeNativeElement?.querySelector(
      '.parent-page-description',
    )?.textContent;

    expect(title?.trim()).toBe('Messages');
    expect(description?.trim()).toContain(
      'Communicate directly with your child’s teachers',
    );
  });
});
