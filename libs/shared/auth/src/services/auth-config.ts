import { InjectionToken, Provider } from '@angular/core';
import { AuthProvider, LocalDemoAuthProvider } from './auth-provider';

export interface AuthConfig {
  /**
   * When true, unauthenticated users are redirected to loginRoute and
   * cross-role navigation is blocked by authGuard / roleGuard.
   * Keep false during frontend preview/dev until backend auth is connected.
   */
  enforceGuards: boolean;
  loginRoute: string;
  unauthorizedRoute: string;
  storageKey: string;
  persistSessionInBrowser: boolean;
}

export const DEFAULT_AUTH_CONFIG: AuthConfig = {
  enforceGuards: false,
  loginRoute: '/auth/sign-in',
  unauthorizedRoute: '/auth/unauthorized',
  storageKey: 'schoolhub.auth.session.v1',
  persistSessionInBrowser: true,
};

export const AUTH_CONFIG = new InjectionToken<AuthConfig>(
  'SCHOOL_HUB_AUTH_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_AUTH_CONFIG,
  },
);

export const AUTH_PROVIDER = new InjectionToken<AuthProvider>(
  'SCHOOL_HUB_AUTH_PROVIDER',
  {
    providedIn: 'root',
    factory: () => new LocalDemoAuthProvider(),
  },
);

export function provideAuth(config: Partial<AuthConfig> = {}): Provider[] {
  return [
    {
      provide: AUTH_CONFIG,
      useValue: {
        ...DEFAULT_AUTH_CONFIG,
        ...config,
      },
    },
  ];
}
