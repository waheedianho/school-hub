import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditTab, AuditTabId } from '../../data/super-admin-audit.models';

@Component({
  selector: 'school-hub-audit-tabs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-tabs.html',
  styleUrl: './audit-tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditTabsComponent {
  readonly tabs = input.required<AuditTab[]>();
  readonly activeTab = input.required<AuditTabId>();
  readonly tabChange = output<AuditTabId>();

  selectTab(id: AuditTabId): void {
    this.tabChange.emit(id);
  }
}
