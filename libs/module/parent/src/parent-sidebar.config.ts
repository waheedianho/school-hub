import { SidebarSection } from '@school-hub/layout';
import { PARENT_PAGES } from './parent-pages.config';

export const PARENT_SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    heading: 'Parent / Guardian',
    items: PARENT_PAGES.map((page) => ({
      label: page.label,
      icon: page.icon,
      route: `/parent/${page.path}`,
      exact: false,
      badge: page.badge,
      badgeClass: page.badgeClass,
    })),
  },
];
