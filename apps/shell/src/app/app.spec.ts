import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { AuthStore } from '@school-hub/auth';
import { appRoutes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();

    await TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes), provideAnimationsAsync()],
    }).compileComponents();
  });

  it('should render sign-in as the landing page at / without redirecting when unauthenticated', async () => {
    const router = TestBed.inject(Router);
    const harness = await RouterTestingHarness.create('/');

    expect(router.url).toBe('/');
    expect(
      harness.routeNativeElement?.querySelector('h1')?.textContent,
    ).toContain('Welcome back to SchoolHub');
  });

  it('should redirect / to the authenticated user home route when signed in', async () => {
    const authStore = TestBed.inject(AuthStore);
    const router = TestBed.inject(Router);
    await authStore.signIn({
      email: 'tunde.a@learno.com',
      password: 'demo-password',
    });

    const harness = await RouterTestingHarness.create('/');
    expect(router.url).toBe('/teacher/dashboard');
    expect(
      harness.routeNativeElement?.querySelector('h1')?.textContent,
    ).toContain('Dashboard');
  });

  it('should render page for parent when url is /parent', async () => {
    const harness = await RouterTestingHarness.create('/parent');
    expect(
      harness.routeNativeElement?.querySelector('p')?.textContent,
    ).toContain('Parent works!');
  });

  it('should render page for teacher when url is /teacher', async () => {
    const harness = await RouterTestingHarness.create('/teacher');
    expect(
      harness.routeNativeElement?.querySelector('h1')?.textContent,
    ).toContain('Dashboard');
  }, 15000);

  it('should render page for student when url is /student', async () => {
    const harness = await RouterTestingHarness.create('/student');
    expect(
      harness.routeNativeElement?.querySelector('h1')?.textContent,
    ).toContain('Dashboard');
  });

  it('should render page for school admin when url is /school-admin', async () => {
    const harness = await RouterTestingHarness.create('/school-admin');
    expect(
      harness.routeNativeElement?.querySelector('h1')?.textContent,
    ).toContain('Dashboard');
  });

  it('should render page for super admin when url is /super-admin', async () => {
    const harness = await RouterTestingHarness.create('/super-admin');
    expect(
      harness.routeNativeElement?.querySelector('lib-super-admin p')
        ?.textContent,
    ).toContain('SuperAdmin works!');
  });

  it('should render sign-in page when url is /auth/sign-in', async () => {
    const harness = await RouterTestingHarness.create('/auth/sign-in');
    expect(
      harness.routeNativeElement?.querySelector('h1')?.textContent,
    ).toContain('Welcome back to SchoolHub');
  });
});
