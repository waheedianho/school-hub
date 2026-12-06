import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DEMO_ACCOUNTS } from '../../services/auth-provider';
import { AuthStore } from '../../services/auth.store';
import { DemoAccountPreset, UserRole } from '../../models/auth.model';
import { AuthFrameComponent } from '../../components/auth-frame/auth-frame';

@Component({
  selector: 'school-hub-sign-in',
  imports: [FormsModule, RouterLink, AuthFrameComponent],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInComponent {
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly demoAccounts = DEMO_ACCOUNTS;
  readonly isLoading = this.authStore.isLoading;
  readonly storeError = this.authStore.error;

  readonly email = signal<string>('');
  readonly password = signal<string>('');
  readonly rememberMe = signal<boolean>(true);
  readonly preferredRole = signal<UserRole>('student');
  readonly showPassword = signal<boolean>(false);
  readonly validationError = signal<string | null>(null);

  togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  selectDemoPreset(preset: DemoAccountPreset): void {
    this.email.set(preset.email);
    this.password.set(preset.password);
    this.preferredRole.set(preset.role);
    this.validationError.set(null);
    this.authStore.clearError();
  }

  async onSubmit(): Promise<void> {
    this.validationError.set(null);
    const trimmedEmail = this.email().trim();
    const rawPassword = this.password().trim();

    if (!trimmedEmail || !rawPassword) {
      this.validationError.set(
        'Enter both your email address and password to continue.',
      );
      return;
    }

    try {
      await this.authStore.signIn({
        email: trimmedEmail,
        password: rawPassword,
        rememberMe: this.rememberMe(),
        preferredRole: this.preferredRole(),
      });

      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      const destination = this.authStore.resolvePostLoginRoute(returnUrl);
      await this.router.navigateByUrl(destination);
    } catch {
      // Error signal is already populated by AuthStore.
    }
  }
}
