import { Route } from '@angular/router';
import {
  SignInComponent,
  authGuard,
  authRoutes,
  guestGuard,
  roleGuard,
} from '@school-hub/auth';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Sign In | SchoolHub',
    canActivate: [guestGuard],
    component: SignInComponent,
  },
  {
    path: 'auth',
    children: authRoutes,
  },
  {
    path: 'student',
    canMatch: [authGuard, roleGuard(['student'])],
    loadChildren: () =>
      import('@school-hub/student').then((m) => m.studentRoutes),
  },
  {
    path: 'teacher',
    canMatch: [authGuard, roleGuard(['teacher'])],
    loadChildren: () =>
      import('@school-hub/teacher').then((m) => m.teacherRoutes),
  },
  {
    path: 'parent',
    canMatch: [authGuard, roleGuard(['parent'])],
    loadChildren: () =>
      import('@school-hub/parent').then((m) => m.parentRoutes),
  },
  {
    path: 'school-admin',
    canMatch: [authGuard, roleGuard(['school_admin'])],
    loadChildren: () =>
      import('@school-hub/school-admin').then((m) => m.schoolAdminRoutes),
  },
  {
    path: 'super-admin',
    canMatch: [authGuard, roleGuard(['super_admin'])],
    loadChildren: () =>
      import('@school-hub/super-admin').then((m) => m.superAdminRoutes),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
