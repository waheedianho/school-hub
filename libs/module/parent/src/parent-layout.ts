import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { AuthStore } from '@school-hub/auth';
import { ShellComponent, SidebarSection } from '@school-hub/layout';
import { filter, map, startWith } from 'rxjs';
import { ParentChildSwitcherComponent } from './child-switcher/child-switcher';
import { ParentContextStore } from './data/parent-context.store';
import { PARENT_PAGES, ParentPage } from './parent-pages.config';

@Component({
  selector: 'school-hub-parent-layout',
  standalone: true,
  imports: [ShellComponent, ParentChildSwitcherComponent],
  templateUrl: './parent-layout.html',
  styleUrl: './parent-layout.scss',
})
export class ParentLayoutComponent {
  private readonly authStore = inject(AuthStore);
  private readonly parentContext = inject(ParentContextStore);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  readonly currentPage = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.resolveActivePage()),
    ),
    { initialValue: this.resolveActivePage() },
  );

  readonly schoolName = computed(
    () =>
      this.authStore.schoolName() ?? this.parentContext.profile().schoolName,
  );
  readonly schoolLogoUrl = this.authStore.schoolLogoUrl;

  readonly headerUser = computed(() =>
    this.authStore.toHeaderUser(this.parentContext.headerUser(), 'parent'),
  );

  readonly sidebarSections = computed<SidebarSection[]>(() => {
    const activeChild = this.parentContext.activeChild();
    const unreadMessages = activeChild?.unreadMessagesCount ?? 0;
    const pendingConsents = activeChild?.pendingConsentsCount ?? 0;

    return [
      {
        heading: 'Parent / Guardian',
        items: PARENT_PAGES.map((page) => {
          let badge = page.badge;
          let badgeClass = page.badgeClass;

          if (page.path === 'messages' && unreadMessages > 0) {
            badge = String(unreadMessages);
            badgeClass = 'text-primary-600 bg-primary-50 dark:bg-[#ffffff14]';
          } else if (page.path === 'consents' && pendingConsents > 0) {
            badge = String(pendingConsents);
            badgeClass = 'text-orange-600 bg-orange-100 dark:bg-[#ffffff14]';
          }

          return {
            label: page.label,
            icon: page.icon,
            route: `/parent/${page.path}`,
            exact: false,
            badge,
            badgeClass,
          };
        }),
      },
    ];
  });

  private resolveActivePage(): ParentPage {
    let route: ActivatedRoute | null = this.activatedRoute;
    while (route?.firstChild) {
      route = route.firstChild;
    }

    const fromActivatedRoute = route?.snapshot?.data?.['page'] as
      | ParentPage
      | undefined;
    if (fromActivatedRoute) {
      return fromActivatedRoute;
    }

    let snapshot = this.router.routerState?.snapshot?.root ?? null;
    while (snapshot?.firstChild) {
      snapshot = snapshot.firstChild;
    }

    const fromRouterState = snapshot?.data?.['page'] as ParentPage | undefined;
    return fromRouterState ?? PARENT_PAGES[0];
  }
}
