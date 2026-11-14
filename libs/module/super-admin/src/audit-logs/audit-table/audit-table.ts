import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AuditEventStatus,
  AuditLogItem,
} from '../../data/super-admin-audit.models';

@Component({
  selector: 'school-hub-audit-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audit-table.html',
  styleUrl: './audit-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditTableComponent {
  readonly logs = input.required<AuditLogItem[]>();
  readonly totalCount = input.required<number>();
  readonly currentPage = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly searchQuery = input<string>('');
  readonly selectedSchool = input<string>('All Schools');
  readonly selectedRole = input<string>('All Roles');
  readonly selectedModule = input<string>('All Modules');
  readonly selectedRisk = input<string>('All Levels');
  readonly selectedStatus = input<string>('All Status');
  readonly selectedDateRange = input<string>('May 1 – May 31, 2025');
  readonly sortField = input<keyof AuditLogItem>('timestamp');
  readonly sortDirection = input<'asc' | 'desc'>('desc');

  readonly searchChange = output<string>();
  readonly schoolChange = output<string>();
  readonly roleChange = output<string>();
  readonly moduleChange = output<string>();
  readonly riskChange = output<string>();
  readonly statusChange = output<string>();
  readonly dateRangeChange = output<string>();
  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();
  readonly sortChange = output<keyof AuditLogItem>();
  readonly selectLog = output<AuditLogItem>();
  readonly exportLogs = output<void>();
  readonly saveFilter = output<void>();
  readonly updateStatus = output<{
    eventId: string;
    status: AuditEventStatus;
  }>();

  readonly openActionMenuId = signal<string | null>(null);

  toggleActionMenu(id: string, event: Event): void {
    event.stopPropagation();
    this.openActionMenuId.update((curr) => (curr === id ? null : id));
  }

  closeActionMenu(): void {
    this.openActionMenuId.set(null);
  }

  onRowClick(log: AuditLogItem): void {
    this.selectLog.emit(log);
  }

  onSort(field: keyof AuditLogItem): void {
    this.sortChange.emit(field);
  }

  onPageSelect(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  onPageSizeSelect(size: number): void {
    this.pageSizeChange.emit(size);
  }

  onStatusChange(
    eventId: string,
    status: AuditEventStatus,
    event: Event,
  ): void {
    event.stopPropagation();
    this.updateStatus.emit({ eventId, status });
    this.closeActionMenu();
  }

  copyToClipboard(text: string, event: Event): void {
    event.stopPropagation();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
    this.closeActionMenu();
  }
}
