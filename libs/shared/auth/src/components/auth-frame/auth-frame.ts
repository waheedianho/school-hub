import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ThemeService } from '@school-hub/theming';

@Component({
  selector: 'school-hub-auth-frame',
  imports: [RouterLink],
  templateUrl: './auth-frame.html',
  styleUrl: './auth-frame.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthFrameComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly themeService = inject(ThemeService);

  readonly heading = input.required<string>();
  readonly subheading = input<string>('');
  readonly isDarkMode = signal<boolean>(false);

  toggleDarkMode(): void {
    const next = !this.isDarkMode();
    this.isDarkMode.set(next);
    if (isPlatformBrowser(this.platformId)) {
      this.themeService.toggleDarkMode(next);
    }
  }
}
