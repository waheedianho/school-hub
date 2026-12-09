import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeaderComponent } from './header';

describe('Header', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle is-sticky class when window scrolls past threshold', () => {
    const headerEl = fixture.nativeElement.querySelector(
      '#header-area',
    ) as HTMLElement | null;
    expect(component.isSticky()).toBe(false);
    expect(headerEl?.classList.contains('is-sticky')).toBe(false);

    Object.defineProperty(window, 'scrollY', {
      value: 48,
      configurable: true,
    });
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(component.isSticky()).toBe(true);
    expect(headerEl?.classList.contains('is-sticky')).toBe(true);

    Object.defineProperty(window, 'scrollY', {
      value: 0,
      configurable: true,
    });
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(component.isSticky()).toBe(false);
    expect(headerEl?.classList.contains('is-sticky')).toBe(false);
  });
});
