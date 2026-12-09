import { Routes } from '@angular/router';
import { Parent } from './parent';
import { ParentLayoutComponent } from './parent-layout';
import { PARENT_PAGES } from './parent-pages.config';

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
      ...PARENT_PAGES.filter((page) => page.path !== 'dashboard').map(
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
