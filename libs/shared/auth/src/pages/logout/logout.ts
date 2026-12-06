import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthFrameComponent } from '../../components/auth-frame/auth-frame';
import { AuthStore } from '../../services/auth.store';

@Component({
  selector: 'school-hub-logout',
  imports: [RouterLink, AuthFrameComponent],
  templateUrl: './logout.html',
  styleUrl: './logout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoutComponent implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly authStore = inject(AuthStore);

  readonly signedOutUser = this.authStore.lastSignedOutUser;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      void this.authStore.signOut();
    }
  }
}
