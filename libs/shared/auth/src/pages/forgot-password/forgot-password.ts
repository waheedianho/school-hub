import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthFrameComponent } from '../../components/auth-frame/auth-frame';
import { AuthActionResult } from '../../models/auth.model';
import { AuthStore } from '../../services/auth.store';

@Component({
  selector: 'school-hub-forgot-password',
  imports: [FormsModule, RouterLink, AuthFrameComponent],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordComponent {
  private readonly authStore = inject(AuthStore);

  readonly isLoading = this.authStore.isLoading;
  readonly email = signal<string>('');
  readonly feedback = signal<AuthActionResult | null>(null);

  async onSubmit(): Promise<void> {
    const result = await this.authStore.requestPasswordReset({
      email: this.email(),
    });
    this.feedback.set(result);
  }
}
