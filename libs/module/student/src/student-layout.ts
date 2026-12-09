import { Component, computed, inject } from '@angular/core';
import { AuthStore } from '@school-hub/auth';
import { ShellComponent } from '@school-hub/layout';
import { LearnerProfileStore } from './data/learner-profile-store';
import { STUDENT_SIDEBAR_SECTIONS } from './student-sidebar.config';

@Component({
  selector: 'school-hub-student-layout',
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
      [encouragement]="true"
      [user]="headerUser()"
    ></school-hub-shell>
  `,
})
export class StudentLayoutComponent {
  private readonly authStore = inject(AuthStore);

  sidebarSections = STUDENT_SIDEBAR_SECTIONS;
  readonly profile = inject(LearnerProfileStore);

  readonly schoolName = computed(
    () => this.authStore.schoolName() ?? 'Learno International Academy',
  );
  readonly schoolLogoUrl = this.authStore.schoolLogoUrl;

  readonly headerUser = computed(() =>
    this.authStore.toHeaderUser(this.profile.header(), 'student'),
  );
}
