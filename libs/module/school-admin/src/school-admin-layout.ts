import { Component, computed, inject } from '@angular/core';
import { AuthStore } from '@school-hub/auth';
import { ShellComponent, HeaderUser } from '@school-hub/layout';
import { SCHOOL_ADMIN_SIDEBAR_SECTIONS } from './school-admin-sidebar.config';

@Component({
  selector: 'school-hub-admin-layout',
  standalone: true,
  imports: [ShellComponent],
  template: `
    <school-hub-shell
      [sidebarSections]="sidebarSections"
      [sidebarTheme]="'light'"
      [logoText]="'Learno'"
      [schoolName]="schoolName()"
      [schoolLogoUrl]="schoolLogoUrl()"
      variant="learner"
      [user]="headerUser()"
    ></school-hub-shell>
  `,
})
export class SchoolAdminLayoutComponent {
  private readonly authStore = inject(AuthStore);

  sidebarSections = SCHOOL_ADMIN_SIDEBAR_SECTIONS;

  readonly schoolName = computed(
    () => this.authStore.schoolName() ?? 'Learno International Academy',
  );
  readonly schoolLogoUrl = this.authStore.schoolLogoUrl;

  adminUser: HeaderUser = {
    name: 'School Admin',
    role: 'Super Admin',
    avatarUrl: 'images/admin.png',
    profileRoute: '/school-admin/settings',
    settingsRoute: '/school-admin/settings',
  };

  readonly headerUser = computed(() =>
    this.authStore.toHeaderUser(this.adminUser, 'school_admin'),
  );
}
