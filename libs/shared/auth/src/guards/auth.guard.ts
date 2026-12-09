import { inject } from '@angular/core';
import {
  CanActivateFn,
  CanMatchFn,
  Route,
  Router,
  UrlSegment,
} from '@angular/router';
import { UserRole } from '../models/auth.model';
import { AUTH_CONFIG } from '../services/auth-config';
import { AuthStore } from '../services/auth.store';

function buildAttemptedUrl(route: Route, segments: UrlSegment[]): string {
  const pathSegments = segments.map((s) => s.path).filter(Boolean);
  if (pathSegments.length > 0) {
    return `/${pathSegments.join('/')}`;
  }
  return route.path ? `/${route.path}` : '/';
}

/**
 * Protects portal routes when `AUTH_CONFIG.enforceGuards` is enabled.
 * Uses `CanMatchFn` so unauthorized lazy bundles are not downloaded.
 */
export const authGuard: CanMatchFn = (route, segments) => {
  const config = inject(AUTH_CONFIG);
  if (!config.enforceGuards) {
    return true;
  }

  const authStore = inject(AuthStore);
  const router = inject(Router);

  if (authStore.isLocked()) {
    return router.createUrlTree(['/auth/lock-screen'], {
      queryParams: { returnUrl: buildAttemptedUrl(route, segments) },
    });
  }

  if (authStore.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([config.loginRoute], {
    queryParams: { returnUrl: buildAttemptedUrl(route, segments) },
  });
};

/**
 * Restricts a portal route to specific user roles when `AUTH_CONFIG.enforceGuards` is true.
 */
export function roleGuard(allowedRoles: readonly UserRole[]): CanMatchFn {
  return (route, segments) => {
    const config = inject(AUTH_CONFIG);
    if (!config.enforceGuards) {
      return true;
    }

    const authStore = inject(AuthStore);
    const router = inject(Router);

    if (!authStore.isAuthenticated()) {
      return router.createUrlTree([config.loginRoute], {
        queryParams: { returnUrl: buildAttemptedUrl(route, segments) },
      });
    }

    if (authStore.hasRole(allowedRoles)) {
      return true;
    }

    return router.createUrlTree([config.unauthorizedRoute], {
      queryParams: { attempted: buildAttemptedUrl(route, segments) },
    });
  };
}

/**
 * Prevents signed-in users from landing back on guest-only pages (sign-in, forgot-password).
 */
export const guestGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  if (authStore.isAuthenticated() && !authStore.isLocked()) {
    return router.createUrlTree([authStore.homeRoute()]);
  }

  return true;
};
