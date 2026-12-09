import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SidebarSection } from '../models/sidebar-menu.model';

@Component({
  selector: 'school-hub-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, NgClass],
  templateUrl: './sidebar.html',
})
export class SidebarComponent {
  @Output() closeSidebar = new EventEmitter<void>();
  @Input() encouragement = false;
  /** Menu sections driven by the portal that uses this component */
  @Input() sections: SidebarSection[] = [];

  /** Logo text — configurable per school via white-labelling */
  @Input() logoText = 'SchoolHub';

  /** Logo icon path — platform logo source of truth */
  @Input() logoIcon = 'images/school_hub.webp';

  /** Optional onboarded school name used only as an initials fallback when no school logo exists */
  @Input() set schoolName(value: string | null | undefined) {
    this._schoolName = value?.trim() || null;
  }
  get schoolName(): string | null {
    return this._schoolName;
  }

  /** Optional onboarded school logo URL for dual-logo white-labelling */
  @Input() set schoolLogoUrl(value: string | null | undefined) {
    const normalized = value?.trim() || null;
    if (normalized !== this._schoolLogoUrl) {
      this._schoolLogoUrl = normalized;
      this.schoolLogoFailed = false;
    }
  }
  get schoolLogoUrl(): string | null {
    return this._schoolLogoUrl;
  }

  /** Sidebar theme variant: 'light' (student) or 'dark' (admin/teacher) */
  @Input() theme: 'light' | 'dark' = 'light';

  private _schoolName: string | null = null;
  private _schoolLogoUrl: string | null = null;
  private schoolLogoFailed = false;

  get showSchoolLogo(): boolean {
    return Boolean(this._schoolLogoUrl && !this.schoolLogoFailed);
  }

  get schoolInitials(): string {
    if (!this._schoolName) {
      return '';
    }
    const words = this._schoolName
      .split(/\s+/)
      .map((word) => word.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean);
    if (words.length === 0) {
      return '';
    }
    if (words.length === 1) {
      return words[0].slice(0, 2).toUpperCase();
    }
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  get hasSchoolBranding(): boolean {
    return this.showSchoolLogo || Boolean(this.schoolInitials);
  }

  get brandAriaLabel(): string {
    return this._schoolName
      ? `${this.logoText} — ${this._schoolName}`
      : this.logoText;
  }

  onSchoolLogoError(): void {
    this.schoolLogoFailed = true;
  }

  // Accordion state — supports 3 nesting levels (matches Trezo template)
  openSectionIndex = -1;
  openSectionIndex2 = -1;

  toggleSection(index: number): void {
    this.openSectionIndex = this.openSectionIndex === index ? -1 : index;
    // reset child accordion
    this.openSectionIndex2 = -1;
  }

  isSectionOpen(index: number): boolean {
    return this.openSectionIndex === index;
  }

  toggleSection2(index: number): void {
    this.openSectionIndex2 = this.openSectionIndex2 === index ? -1 : index;
  }

  isSectionOpen2(index: number): boolean {
    return this.openSectionIndex2 === index;
  }
}
