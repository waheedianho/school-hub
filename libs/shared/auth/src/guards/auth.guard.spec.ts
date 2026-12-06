import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Route,
  RouterStateSnapshot,
  UrlSegment,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { provideAuth } from '../services/auth-config';
import { AuthStore } from '../services/auth.store';
import { authGuard, guestGuard, roleGuard } from './auth.guard';

describe('Auth Guards', () => {
  const teacherRoute: Route = { path: 'teacher' };
  const teacherSegments = [
    new UrlSegment('teacher', {}),
    new UrlSegment('gradebook', {}),
  ];

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('allows navigation when enforceGuards is false (development preview mode)', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideAuth({ enforceGuards: false })],
    });

    const canMatch = TestBed.runInInjectionContext(() =>
      authGuard(teacherRoute, teacherSegments),
    );
    const canMatchRole = TestBed.runInInjectionContext(() =>
      roleGuard(['teacher'])(teacherRoute, teacherSegments),
    );

    expect(canMatch).toBe(true);
    expect(canMatchRole).toBe(true);
  });

  it('redirects unauthenticated users to sign-in with returnUrl when enforceGuards is true', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideAuth({ enforceGuards: true })],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard(teacherRoute, teacherSegments),
    );

    expect(result instanceof UrlTree).toBe(true);
    expect((result as UrlTree).toString()).toBe(
      '/auth/sign-in?returnUrl=%2Fteacher%2Fgradebook',
    );
  });

  it('blocks users without the required role and allows matching roles when enforceGuards is true', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideAuth({ enforceGuards: true })],
    });

    const store = TestBed.inject(AuthStore);
    await store.signIn({
      email: 'amina.yusuf@learno.school',
      password: 'demo-password',
    });

    const denied = TestBed.runInInjectionContext(() =>
      roleGuard(['teacher'])(teacherRoute, teacherSegments),
    );
    expect(denied instanceof UrlTree).toBe(true);
    expect((denied as UrlTree).toString()).toBe(
      '/auth/unauthorized?attempted=%2Fteacher%2Fgradebook',
    );

    const allowed = TestBed.runInInjectionContext(() =>
      roleGuard(['student'])({ path: 'student' }, [
        new UrlSegment('student', {}),
      ]),
    );
    expect(allowed).toBe(true);
  });

  it('redirects signed-in users away from guest-only routes via guestGuard', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideAuth({ enforceGuards: true })],
    });

    const store = TestBed.inject(AuthStore);
    await store.signIn({
      email: 'tunde.a@learno.com',
      password: 'demo-password',
    });

    const result = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result instanceof UrlTree).toBe(true);
    expect((result as UrlTree).toString()).toBe('/teacher/dashboard');
  });
});
