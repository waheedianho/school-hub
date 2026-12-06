import { Routes } from '@angular/router';
import { guestGuard } from './guards/auth.guard';

export const authRoutes: Routes = [
  {
    path: '',
    redirectTo: 'sign-in',
    pathMatch: 'full',
  },
  {
    path: 'sign-in',
    title: 'Sign In | SchoolHub',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/sign-in/sign-in').then((m) => m.SignInComponent),
  },
  {
    path: 'forgot-password',
    title: 'Forgot Password | SchoolHub',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password').then(
        (m) => m.ForgotPasswordComponent,
      ),
  },
  {
    path: 'reset-password',
    title: 'Reset Password | SchoolHub',
    loadComponent: () =>
      import('./pages/reset-password/reset-password').then(
        (m) => m.ResetPasswordComponent,
      ),
  },
  {
    path: 'lock-screen',
    title: 'Session Locked | SchoolHub',
    loadComponent: () =>
      import('./pages/lock-screen/lock-screen').then(
        (m) => m.LockScreenComponent,
      ),
  },
  {
    path: 'logout',
    title: 'Signed Out | SchoolHub',
    loadComponent: () =>
      import('./pages/logout/logout').then((m) => m.LogoutComponent),
  },
  {
    path: 'unauthorized',
    title: 'Access Restricted | SchoolHub',
    loadComponent: () =>
      import('./pages/unauthorized/unauthorized').then(
        (m) => m.UnauthorizedComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'sign-in',
  },
];
