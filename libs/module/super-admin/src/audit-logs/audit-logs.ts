import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SuperAdminStore } from '../data/super-admin.store';
import {
  AuditEventStatus,
  AuditLogItem,
  AuditTabId,
  ExportAuditOptions,
  HighRiskAlert,
} from '../data/super-admin-audit.models';
import { AuditMetricsComponent } from './audit-metrics/audit-metrics';
import { AuditTabsComponent } from './audit-tabs/audit-tabs';
import { AuditTableComponent } from './audit-table/audit-table';
import { AuditSidebarComponent } from './audit-sidebar/audit-sidebar';
import { AuditBottomMetricsComponent } from './audit-bottom-metrics/audit-bottom-metrics';
import { AuditDetailModalComponent } from './audit-detail-modal/audit-detail-modal';
import { ExportLogsModalComponent } from './export-logs-modal/export-logs-modal';
import { SaveFilterModalComponent } from './save-filter-modal/save-filter-modal';

@Component({
  selector: 'school-hub-audit-logs',
  standalone: true,
  imports: [
    CommonModule,
    AuditMetricsComponent,
    AuditTabsComponent,
    AuditTableComponent,
    AuditSidebarComponent,
    AuditBottomMetricsComponent,
    AuditDetailModalComponent,
    ExportLogsModalComponent,
    SaveFilterModalComponent,
  ],
  templateUrl: './audit-logs.html',
  styleUrl: './audit-logs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditLogsComponent {
  readonly store = inject(SuperAdminStore);
  private readonly router = inject(Router);

  // Store signals
  readonly topMetrics = this.store.auditTopMetrics;
  readonly tabs = this.store.auditTabs;
  readonly selectedTab = this.store.selectedAuditTab;
  readonly paginatedLogs = this.store.paginatedAuditLogs;
  readonly totalCount = this.store.totalAuditLogsCount;
  readonly currentPage = this.store.auditCurrentPage;
  readonly pageSize = this.store.auditPageSize;
  readonly totalPages = this.store.totalAuditPages;
  readonly searchQuery = this.store.auditSearchQuery;
  readonly selectedSchool = this.store.selectedAuditSchoolFilter;
  readonly selectedRole = this.store.selectedAuditRoleFilter;
  readonly selectedModule = this.store.selectedAuditModuleFilter;
  readonly selectedRisk = this.store.selectedAuditRiskFilter;
  readonly selectedStatus = this.store.selectedAuditStatusFilter;
  readonly selectedDateRange = this.store.selectedAuditDateRange;
  readonly sortField = this.store.auditSortField;
  readonly sortDirection = this.store.auditSortDirection;
  readonly slices = this.store.activityBreakdownSlices;
  readonly alerts = this.store.highRiskAlerts;
  readonly recentAudits = this.store.recentConfigAudits;
  readonly selectedLogForDetail = this.store.selectedAuditLogForDetail;

  // Modals state
  readonly isExportModalOpen = signal<boolean>(false);
  readonly isSaveFilterModalOpen = signal<boolean>(false);
  readonly toastMessage = signal<string | null>(null);

  readonly currentFilterSummary = computed(() => ({
    School: this.selectedSchool(),
    Role: this.selectedRole(),
    Module: this.selectedModule(),
    Risk: this.selectedRisk(),
    Status: this.selectedStatus(),
  }));

  onTabChange(tabId: AuditTabId): void {
    this.store.setAuditTab(tabId);
  }

  onSearchChange(query: string): void {
    this.store.setAuditSearch(query);
  }

  onSchoolChange(school: string): void {
    this.store.setAuditSchoolFilter(school);
  }

  onRoleChange(role: string): void {
    this.store.setAuditRoleFilter(role);
  }

  onModuleChange(mod: string): void {
    this.store.setAuditModuleFilter(mod);
  }

  onRiskChange(risk: string): void {
    this.store.setAuditRiskFilter(risk);
  }

  onStatusChange(status: string): void {
    this.store.setAuditStatusFilter(status);
  }

  onDateRangeChange(range: string): void {
    this.store.setAuditDateRange(range);
  }

  onPageChange(page: number): void {
    this.store.setAuditPage(page);
  }

  onPageSizeChange(size: number): void {
    this.store.setAuditPageSize(size);
  }

  onSortChange(field: keyof AuditLogItem): void {
    this.store.setAuditSort(field);
  }

  onSelectLog(log: AuditLogItem): void {
    this.store.selectAuditLogForDetail(log);
  }

  onCloseDetailModal(): void {
    this.store.selectAuditLogForDetail(null);
  }

  onStatusUpdate(event: { eventId: string; status: AuditEventStatus }): void {
    this.store.updateAuditLogStatus(event.eventId, event.status);
    this.showToast(
      `Event ${event.eventId} marked as ${event.status.toLowerCase()}.`,
    );
  }

  onExportLogs(): void {
    this.isExportModalOpen.set(true);
  }

  onCloseExportModal(): void {
    this.isExportModalOpen.set(false);
  }

  onExportExecuted(opts: ExportAuditOptions): void {
    this.showToast(
      `Audit logs export (${opts.format.toUpperCase()}) queued and downloading.`,
    );
  }

  onSaveFilter(): void {
    this.isSaveFilterModalOpen.set(true);
  }

  onCloseSaveFilterModal(): void {
    this.isSaveFilterModalOpen.set(false);
  }

  onFilterSaved(name: string): void {
    this.showToast(`Filter preset "${name}" saved successfully.`);
  }

  onFilterSecurity(): void {
    this.store.setAuditTab('security');
    this.showToast('Filtered view to Security Events.');
  }

  onReviewFlagged(): void {
    this.store.setAuditStatusFilter('Flagged');
    this.showToast('Filtered view to Flagged events needing review.');
  }

  onOpenRetention(): void {
    this.router.navigate(['/super-admin/system-settings']);
  }

  onSelectAlert(alert: HighRiskAlert): void {
    if (alert.eventId) {
      const target = this.store
        .allAuditLogs()
        .find((l) => l.id === alert.eventId);
      if (target) {
        this.store.selectAuditLogForDetail(target);
        return;
      }
    }
    this.showToast(`Inspecting high-risk alert: ${alert.title}`);
  }

  private showToast(msg: string): void {
    this.toastMessage.set(msg);
    setTimeout(() => {
      this.toastMessage.set(null);
    }, 4000);
  }
}
