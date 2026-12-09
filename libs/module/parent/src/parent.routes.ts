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
      ...PARENT_PAGES.map((page) => ({
        path: page.path,
        component: Parent,
        title: `${page.label} | SchoolHub`,
        data: { page },
      })),
      {
        path: '**',
        redirectTo: 'dashboard',
      },
    ],
  },
];
