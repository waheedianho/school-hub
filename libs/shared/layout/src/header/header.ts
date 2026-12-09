import {
  AfterViewInit,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  Output,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DEFAULT_HEADER_USER, HeaderUser } from '../models/header-user.model';

const STICKY_SCROLL_OFFSET_PX = 12;

@Component({
  selector: 'school-hub-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './header.html',
})
export class HeaderComponent implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  @Input() user: HeaderUser = DEFAULT_HEADER_USER;
  @Input() compact = false;

  @Output() toggleSidebar = new EventEmitter<void>();

  // Button toggle state for dropdowns
  buttonStates: { [key: string]: boolean } = {
    notificationsMenuBtn: false,
    profileMenuBtn: false,
  };

  isFullscreen = false;
  readonly isSticky = signal(false);

  private readonly handleWindowScroll = (): void => {
    this.updateStickyState();
  };

  private readonly handleFullscreenChange = (): void => {
    this.onFullscreenChange();
  };

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.updateStickyState();
    window.addEventListener('scroll', this.handleWindowScroll, {
      passive: true,
    });
    document.addEventListener('fullscreenchange', this.handleFullscreenChange);

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', this.handleWindowScroll);
      document.removeEventListener(
        'fullscreenchange',
        this.handleFullscreenChange,
      );
    });
  }

  updateStickyState(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.isSticky.set(window.scrollY > STICKY_SCROLL_OFFSET_PX);
  }

  onToggleSidebar(): void {
    this.toggleSidebar.emit();
  }

  toggleClass(buttonId: string): void {
    const isCurrentlyActive = this.buttonStates[buttonId];
    for (const key in this.buttonStates) {
      this.buttonStates[key] = false;
    }
    this.buttonStates[buttonId] = !isCurrentlyActive;
  }

  toggleFullscreen(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.isFullscreen) {
      document.exitFullscreen?.();
    } else {
      document.documentElement.requestFullscreen?.();
    }
  }

  onFullscreenChange(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isFullscreen = !!document.fullscreenElement;
    }
  }
}
