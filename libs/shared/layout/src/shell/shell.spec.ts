import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShellComponent } from './shell';

describe('Shell', () => {
  let component: ShellComponent;
  let fixture: ComponentFixture<ShellComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ShellComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the sidebar using SidebarComponent default logoIcon', () => {
    const logoImg = fixture.nativeElement.querySelector(
      'school-hub-sidebar img[alt="logo-icon"]',
    ) as HTMLImageElement | null;
    expect(logoImg?.getAttribute('src')).toBe('images/school_hub.webp');
  });

  it('should pass school white-label branding to the sidebar without overriding platform logoIcon', () => {
    fixture.componentRef.setInput('schoolName', 'Greenfield Academy');
    fixture.componentRef.setInput('schoolLogoUrl', 'images/admin.png');
    fixture.detectChanges();

    const platformImg = fixture.nativeElement.querySelector(
      'school-hub-sidebar img[alt="logo-icon"]',
    ) as HTMLImageElement | null;
    const schoolImg = fixture.nativeElement.querySelector(
      'school-hub-sidebar .brand-school-logo',
    ) as HTMLImageElement | null;

    expect(platformImg?.getAttribute('src')).toBe('images/school_hub.webp');
    expect(schoolImg?.getAttribute('src')).toBe('images/admin.png');
  });
});
