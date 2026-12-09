import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AUTH_CONFIG } from '../services/auth-config';
import { AuthStore } from '../services/auth.store';

/**
 * Attaches bearer credentials to outgoing API requests when present and
 * handles 401 responses by clearing the expired session.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);
  const config = inject(AUTH_CONFIG);
  const router = inject(Router);
  const token = authStore.accessToken();

  const authReq =
    token && !req.headers.has('Authorization')
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        authStore.isAuthenticated()
      ) {
        void authStore.signOut();
        if (config.enforceGuards) {
          void router.navigateByUrl(config.loginRoute);
        }
      }
      return throwError(() => error);
    }),
  );
};
