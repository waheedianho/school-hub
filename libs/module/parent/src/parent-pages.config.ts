export interface ParentPage {
  path: string;
  label: string;
  icon: string;
  description: string;
  badge?: string;
  badgeClass?: string;
}

/**
 * Main Parent / Guardian portal pages in sidebar navigation order.
 */
export const PARENT_PAGES: ParentPage[] = [
  {
    path: 'dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    description:
      'Overview of your child’s academic progress, attendance, upcoming tasks, and school notices.',
  },
  {
    path: 'progress',
    label: 'Academic Progress',
    icon: 'monitoring',
    description:
      'Track subject performance trends, mastery milestones, and recent tutor feedback.',
  },
  {
    path: 'reports',
    label: 'Report Cards',
    icon: 'description',
    description:
      'View and download approved term report cards and academic summaries.',
  },
  {
    path: 'assignments',
    label: 'Assignments & Homework',
    icon: 'assignment',
    description:
      'Monitor upcoming homework, worksheet submissions, portfolio tasks, and grades.',
  },
  {
    path: 'attendance',
    label: 'Attendance & Timetable',
    icon: 'event_available',
    description:
      'Review attendance history, submit absence notices, and view class schedules.',
  },
  {
    path: 'messages',
    label: 'Messages',
    icon: 'mail',
    description:
      'Communicate directly with your child’s teachers and school administration.',
  },
  {
    path: 'announcements',
    label: 'Announcements',
    icon: 'campaign',
    description:
      'Read school circulars, PTA updates, and targeted class notices.',
  },
  {
    path: 'consents',
    label: 'Consents & Safeguarding',
    icon: 'verified_user',
    description:
      'Review and manage parental permissions, media consents, and safeguarding contacts.',
  },
  {
    path: 'meetings',
    label: 'Support & Meetings',
    icon: 'diversity_3',
    description:
      'Track academic support plans and confirm scheduled parent-teacher meetings.',
  },
  {
    path: 'calendar',
    label: 'School Calendar',
    icon: 'calendar_month',
    description:
      'View term dates, examination windows, holidays, and school events.',
  },
  {
    path: 'profile',
    label: 'Profile',
    icon: 'person_outline',
    description:
      'Manage your guardian contact information and view linked children.',
  },
  {
    path: 'settings',
    label: 'Settings',
    icon: 'settings',
    description:
      'Configure notification channels, appearance preferences, and account details.',
  },
];

export function getParentPage(path: string): ParentPage | undefined {
  return PARENT_PAGES.find((page) => page.path === path);
}
