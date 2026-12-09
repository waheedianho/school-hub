import { Component, computed, inject } from '@angular/core';
import { AuthStore } from '@school-hub/auth';
import { ShellComponent, HeaderUser } from '@school-hub/layout';
import { TEACHER_SIDEBAR_SECTIONS } from './teacher-sidebar.config';

@Component({
  selector: 'school-hub-teacher-layout',
  standalone: true,
  imports: [ShellComponent],
  template: `
    <school-hub-shell
      [sidebarSections]="sidebarSections"
      [sidebarTheme]="'light'"
      [logoText]="'SchoolHub'"
      [schoolName]="schoolName()"
      [schoolLogoUrl]="schoolLogoUrl()"
      variant="learner"
      [user]="headerUser()"
    ></school-hub-shell>
  `,
})
export class TeacherLayoutComponent {
  private readonly authStore = inject(AuthStore);

  sidebarSections = TEACHER_SIDEBAR_SECTIONS;

  readonly schoolName = computed(
    () => this.authStore.schoolName() ?? 'Learno International Academy',
  );
  readonly schoolLogoUrl = this.authStore.schoolLogoUrl;

  teacherUser: HeaderUser = {
    name: 'Mr. Tunde A.',
    role: 'English Language Tutor',
    avatarUrl: 'images/admin.png',
    profileRoute: '/teacher/settings',
    settingsRoute: '/teacher/settings',
  };

  readonly headerUser = computed(() =>
    this.authStore.toHeaderUser(this.teacherUser, 'teacher'),
  );
}
