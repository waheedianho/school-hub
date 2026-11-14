import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuditLogsComponent } from './audit-logs';
import { SuperAdminStore } from '../data/super-admin.store';
import { INITIAL_AUDIT_LOGS } from '../data/super-admin-audit.data';

describe('AuditLogsComponent', () => {
  let component: AuditLogsComponent;
  let fixture: ComponentFixture<AuditLogsComponent>;
  let store: SuperAdminStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditLogsComponent],
      providers: [provideRouter([]), SuperAdminStore],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditLogsComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(SuperAdminStore);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create and render all main sections', () => {
    expect(component).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('school-hub-audit-metrics'),
    ).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('school-hub-audit-tabs'),
    ).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('school-hub-audit-table'),
    ).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('school-hub-audit-sidebar'),
    ).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('school-hub-audit-bottom-metrics'),
    ).toBeTruthy();
  });

  it('should handle tab and filter changes', () => {
    component.onTabChange('security');
    expect(store.selectedAuditTab()).toBe('security');

    component.onSearchChange('login');
    expect(store.auditSearchQuery()).toBe('login');

    component.onSchoolChange('Greenfield Academy');
    expect(store.selectedAuditSchoolFilter()).toBe('Greenfield Academy');

    component.onRoleChange('School Admin');
    expect(store.selectedAuditRoleFilter()).toBe('School Admin');

    component.onModuleChange('Security');
    expect(store.selectedAuditModuleFilter()).toBe('Security');

    component.onRiskChange('High');
    expect(store.selectedAuditRiskFilter()).toBe('High');

    component.onStatusChange('Success');
    expect(store.selectedAuditStatusFilter()).toBe('Success');

    component.onDateRangeChange('Jun 1 – Jun 30, 2025');
    expect(store.selectedAuditDateRange()).toBe('Jun 1 – Jun 30, 2025');

    component.onPageChange(2);
    expect(store.auditCurrentPage()).toBe(2);

    component.onPageSizeChange(25);
    expect(store.auditPageSize()).toBe(25);

    component.onSortChange('action');
    expect(store.auditSortField()).toBe('action');
  });

  it('should select log for detail modal and handle close', () => {
    component.onSelectLog(INITIAL_AUDIT_LOGS[0]);
    expect(store.selectedAuditLogForDetail()?.id).toBe(
      INITIAL_AUDIT_LOGS[0].id,
    );

    component.onCloseDetailModal();
    expect(store.selectedAuditLogForDetail()).toBeNull();
  });

  it('should update status and trigger toast', () => {
    component.onStatusUpdate({ eventId: 'EVT-128456', status: 'Reviewed' });
    const log = store.allAuditLogs().find((l) => l.id === 'EVT-128456');
    expect(log?.status).toBe('Reviewed');
    expect(component.toastMessage()).toContain('marked as reviewed');
  });

  it('should handle export logs modal workflow', () => {
    expect(component.isExportModalOpen()).toBe(false);
    component.onExportLogs();
    expect(component.isExportModalOpen()).toBe(true);

    component.onExportExecuted({
      format: 'csv',
      dateRange: 'May 1 – May 31, 2025',
      includeRawPayload: true,
      filterByCurrentView: true,
    });
    expect(component.toastMessage()).toContain('export (CSV) queued');

    component.onCloseExportModal();
    expect(component.isExportModalOpen()).toBe(false);
  });

  it('should handle save filter modal workflow', () => {
    expect(component.isSaveFilterModalOpen()).toBe(false);
    component.onSaveFilter();
    expect(component.isSaveFilterModalOpen()).toBe(true);

    component.onFilterSaved('Suspicious Admin Activity');
    expect(component.toastMessage()).toContain(
      'Filter preset "Suspicious Admin Activity" saved',
    );

    component.onCloseSaveFilterModal();
    expect(component.isSaveFilterModalOpen()).toBe(false);
  });

  it('should handle sidebar quick actions', () => {
    component.onFilterSecurity();
    expect(store.selectedAuditTab()).toBe('security');

    component.onReviewFlagged();
    expect(store.selectedAuditStatusFilter()).toBe('Flagged');

    const routerSpy = vi.spyOn(router, 'navigate');
    component.onOpenRetention();
    expect(routerSpy).toHaveBeenCalledWith(['/super-admin/system-settings']);
  });

  it('should select log on alert click if eventId matches', () => {
    component.onSelectAlert({
      id: 'ALR-001',
      title: 'Failed login attempts spike',
      subtitle: '1,128 attempts',
      timeAgo: '10 min ago',
      severity: 'critical',
      eventId: 'EVT-128455',
    });
    expect(store.selectedAuditLogForDetail()?.id).toBe('EVT-128455');
  });
});
