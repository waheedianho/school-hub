import { Routes } from '@angular/router';
import { Parent } from './parent';
import { ParentLayoutComponent } from './parent-layout';
import { PARENT_PAGES } from './parent-pages.config';

const IMPLEMENTED_PATHS = new Set(['dashboard', 'progress', 'reports']);

export const parentRoutes: Routes = [
  {
    path: '',
    component: ParentLayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        title: 'Dashboard | SchoolHub',
        data: { page: PARENT_PAGES[0] },
        loadComponent: () =>
          import('./dashboard/parent-dashboard').then(
            (m) => m.ParentDashboardComponent,
          ),
      },
      {
        path: 'progress',
        title: 'Academic Progress | SchoolHub',
        data: { page: PARENT_PAGES[1] },
        loadComponent: () =>
          import('./progress/parent-progress').then(
            (m) => m.ParentProgressComponent,
          ),
      },
      {
        path: 'reports',
        title: 'Report Cards | SchoolHub',
        data: { page: PARENT_PAGES[2] },
        loadComponent: () =>
          import('./reports/parent-reports').then(
            (m) => m.ParentReportsComponent,
          ),
      },
      ...PARENT_PAGES.filter((page) => !IMPLEMENTED_PATHS.has(page.path)).map(
        (page) => ({
          path: page.path,
          component: Parent,
          title: `${page.label} | SchoolHub`,
          data: { page },
        }),
      ),
      {
        path: '**',
        redirectTo: 'dashboard',
      },
    ],
  },
];
