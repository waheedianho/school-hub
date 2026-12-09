import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_HEADER_USER } from '@school-hub/layout';
import { provideAuth } from './auth-config';
import { AuthStore } from './auth.store';

describe('AuthStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  function setup(platform: 'browser' | 'server' = 'browser'): AuthStore {
    TestBed.configureTestingModule({
      providers: [
        provideAuth({ enforceGuards: true }),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    return TestBed.inject(AuthStore);
  }

  it('signs in a preset teacher account and persists to localStorage when rememberMe is true', async () => {
    const store = setup('browser');

    const session = await store.signIn({
      email: 'tunde.a@learno.com',
      password: 'demo-password',
      rememberMe: true,
    });

    expect(session.user.activeRole).toBe('teacher');
    expect(store.isAuthenticated()).toBe(true);
    expect(store.homeRoute()).toBe('/teacher/dashboard');
    expect(store.isDemoMode()).toBe(true);
    expect(
      window.localStorage.getItem('schoolhub.auth.session.v1'),
    ).toBeTruthy();

    const headerUser = store.toHeaderUser(DEFAULT_HEADER_USER);
    expect(headerUser.name).toBe('Mr. Tunde A.');
    expect(headerUser.settingsRoute).toBe('/teacher/settings');
  });

  it('prevents cross-role or open-redirect returnUrl values', async () => {
    const store = setup('browser');
    await store.signIn({
      email: 'amina.yusuf@learno.school',
      password: 'demo-password',
    });

    expect(store.resolvePostLoginRoute('/student/assessments')).toBe(
      '/student/assessments',
    );
    expect(store.resolvePostLoginRoute('/teacher/gradebook')).toBe(
      '/student/dashboard',
    );
    expect(store.resolvePostLoginRoute('//evil.example.com')).toBe(
      '/student/dashboard',
    );
  });

  it('supports switching roles for multi-role users and resets cleanly on signOut', async () => {
    const store = setup('browser');
    await store.signIn({
      email: 'tunde.a@learno.com',
      password: 'demo-password',
    });

    expect(store.switchRole('parent')).toBe(true);
    expect(store.activeRole()).toBe('parent');
    expect(store.homeRoute()).toBe('/parent/dashboard');
    expect(store.switchRole('super_admin')).toBe(false);

    await store.signOut();
    expect(store.isAuthenticated()).toBe(false);
    expect(store.lastSignedOutUser()?.name).toBe('Mr. Tunde A.');
    expect(window.localStorage.getItem('schoolhub.auth.session.v1')).toBeNull();
  });

  it('recovers safely from corrupted browser storage and runs cleanly on SSR server', () => {
    window.localStorage.setItem('schoolhub.auth.session.v1', '{invalid-json');
    const browserStore = setup('browser');
    expect(browserStore.isAuthenticated()).toBe(false);
    expect(window.localStorage.getItem('schoolhub.auth.session.v1')).toBeNull();

    TestBed.resetTestingModule();
    const serverStore = setup('server');
    expect(serverStore.isAuthenticated()).toBe(false);
  });
});
