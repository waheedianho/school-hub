import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthFrameComponent } from '../../components/auth-frame/auth-frame';
import { AuthStore } from '../../services/auth.store';

@Component({
  selector: 'school-hub-lock-screen',
  imports: [FormsModule, RouterLink, AuthFrameComponent],
  templateUrl: './lock-screen.html',
  styleUrl: './lock-screen.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LockScreenComponent {
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly user = this.authStore.user;
  readonly isLoading = this.authStore.isLoading;
  readonly password = signal<string>('');
  readonly errorMessage = signal<string | null>(null);

  async onUnlock(): Promise<void> {
    this.errorMessage.set(null);
    const result = await this.authStore.unlockScreen(this.password());
    if (!result.success) {
      this.errorMessage.set(result.message);
      return;
    }

    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    await this.router.navigateByUrl(
      this.authStore.resolvePostLoginRoute(returnUrl),
    );
  }
}
