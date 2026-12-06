import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthFrameComponent } from '../../components/auth-frame/auth-frame';
import { USER_ROLE_LABELS } from '../../models/auth.model';
import { AuthStore } from '../../services/auth.store';

@Component({
  selector: 'school-hub-unauthorized',
  imports: [RouterLink, AuthFrameComponent],
  templateUrl: './unauthorized.html',
  styleUrl: './unauthorized.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnauthorizedComponent {
  private readonly authStore = inject(AuthStore);
  private readonly route = inject(ActivatedRoute);

  readonly homeRoute = this.authStore.homeRoute;
  readonly isAuthenticated = this.authStore.isAuthenticated;
  readonly attemptedPath = this.route.snapshot.queryParamMap.get('attempted');

  get activeRoleLabel(): string {
    const role = this.authStore.activeRole();
    return role ? USER_ROLE_LABELS[role] : 'Guest';
  }
}
