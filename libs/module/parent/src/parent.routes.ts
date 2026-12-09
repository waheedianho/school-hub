import { Routes } from '@angular/router';
import { Parent } from './parent';
import { ParentLayoutComponent } from './parent-layout';
import { PARENT_PAGES } from './parent-pages.config';

const IMPLEMENTED_PATHS = new Set([
  'dashboard',
  'progress',
  'reports',
  'assignments',
  'attendance',
  'messages',
  'announcements',
  'consents',
  'meetings',
  'calendar',
]);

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
      {
        path: 'assignments',
        title: 'Assignments & Homework | SchoolHub',
        data: { page: PARENT_PAGES[3] },
        loadComponent: () =>
          import('./assignments/parent-assignments').then(
            (m) => m.ParentAssignmentsComponent,
          ),
      },
      {
        path: 'attendance',
        title: 'Attendance & Timetable | SchoolHub',
        data: { page: PARENT_PAGES[4] },
        loadComponent: () =>
          import('./attendance/parent-attendance').then(
            (m) => m.ParentAttendanceComponent,
          ),
      },
      {
        path: 'messages',
        title: 'Messages | SchoolHub',
        data: { page: PARENT_PAGES[5] },
        loadComponent: () =>
          import('./messages/parent-messages').then(
            (m) => m.ParentMessagesComponent,
          ),
      },
      {
        path: 'announcements',
        title: 'Announcements | SchoolHub',
        data: { page: PARENT_PAGES[6] },
        loadComponent: () =>
          import('./announcements/parent-announcements').then(
            (m) => m.ParentAnnouncementsComponent,
          ),
      },
      {
        path: 'consents',
        title: 'Consents & Safeguarding | SchoolHub',
        data: { page: PARENT_PAGES[7] },
        loadComponent: () =>
          import('./consents/parent-consents').then(
            (m) => m.ParentConsentsComponent,
          ),
      },
      {
        path: 'meetings',
        title: 'Support & Meetings | SchoolHub',
        data: { page: PARENT_PAGES[8] },
        loadComponent: () =>
          import('./meetings/parent-meetings').then(
            (m) => m.ParentMeetingsComponent,
          ),
      },
      {
        path: 'calendar',
        title: 'School Calendar | SchoolHub',
        data: { page: PARENT_PAGES[9] },
        loadComponent: () =>
          import('./calendar/parent-calendar').then(
            (m) => m.ParentCalendarComponent,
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
