import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthFrameComponent } from '../../components/auth-frame/auth-frame';
import { AuthActionResult } from '../../models/auth.model';
import { AuthStore } from '../../services/auth.store';

@Component({
  selector: 'school-hub-reset-password',
  imports: [FormsModule, RouterLink, AuthFrameComponent],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordComponent implements OnInit {
  private readonly authStore = inject(AuthStore);
  private readonly route = inject(ActivatedRoute);

  readonly isLoading = this.authStore.isLoading;
  readonly token = signal<string>('preview-reset-token');
  readonly newPassword = signal<string>('');
  readonly confirmPassword = signal<string>('');
  readonly feedback = signal<AuthActionResult | null>(null);

  ngOnInit(): void {
    const queryToken = this.route.snapshot.queryParamMap.get('token');
    if (queryToken) {
      this.token.set(queryToken);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.newPassword() !== this.confirmPassword()) {
      this.feedback.set({
        success: false,
        message: 'New password and confirmation do not match.',
        isLocalSimulation: true,
      });
      return;
    }

    const result = await this.authStore.resetPassword({
      token: this.token(),
      newPassword: this.newPassword(),
    });
    this.feedback.set(result);
  }
}
