import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarComponent } from './sidebar';

describe('Sidebar', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use the SchoolHub logo icon by default with no school lockup or text', () => {
    const logoImg = fixture.nativeElement.querySelector(
      'img[alt="logo-icon"]',
    ) as HTMLImageElement | null;
    expect(component.logoIcon).toBe('images/school_hub.webp');
    expect(logoImg?.getAttribute('src')).toBe('images/school_hub.webp');
    expect(fixture.nativeElement.querySelector('.brand-divider')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('.brand-school-logo'),
    ).toBeNull();
    expect(
      fixture.nativeElement.querySelector('.brand-school-fallback'),
    ).toBeNull();
  });

  it('should render dual-icon lockup with school logo and no text when schoolLogoUrl is provided', () => {
    fixture.componentRef.setInput('schoolName', 'Learno International Academy');
    fixture.componentRef.setInput('schoolLogoUrl', 'images/admin.png');
    fixture.detectChanges();

    const schoolImg = fixture.nativeElement.querySelector(
      '.brand-school-logo',
    ) as HTMLImageElement | null;
    expect(
      fixture.nativeElement.querySelector('.brand-divider'),
    ).not.toBeNull();
    expect(schoolImg?.getAttribute('src')).toBe('images/admin.png');
    expect(
      fixture.nativeElement.querySelector('.brand-school-fallback'),
    ).toBeNull();
    expect(
      fixture.nativeElement.querySelector('.brand-lockup')?.textContent?.trim(),
    ).toBe('');
  });

  it('should render initials fallback from schoolName when schoolLogoUrl is not provided or errors', () => {
    fixture.componentRef.setInput('schoolName', 'Learno International Academy');
    fixture.detectChanges();

    const fallback = fixture.nativeElement.querySelector(
      '.brand-school-fallback',
    ) as HTMLElement | null;
    expect(fallback?.textContent?.trim()).toBe('LI');

    fixture.componentRef.setInput('schoolLogoUrl', 'images/missing.png');
    fixture.detectChanges();
    const schoolImg = fixture.nativeElement.querySelector(
      '.brand-school-logo',
    ) as HTMLImageElement | null;
    schoolImg?.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.brand-school-logo'),
    ).toBeNull();
    expect(
      fixture.nativeElement
        .querySelector('.brand-school-fallback')
        ?.textContent?.trim(),
    ).toBe('LI');
  });
});
