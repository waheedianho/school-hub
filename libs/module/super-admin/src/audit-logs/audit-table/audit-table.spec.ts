import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditTableComponent } from './audit-table';
import { INITIAL_AUDIT_LOGS } from '../../data/super-admin-audit.data';
import {
  AuditEventStatus,
  AuditLogItem,
} from '../../data/super-admin-audit.models';

describe('AuditTableComponent', () => {
  let component: AuditTableComponent;
  let fixture: ComponentFixture<AuditTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('logs', INITIAL_AUDIT_LOGS);
    fixture.componentRef.setInput('totalCount', INITIAL_AUDIT_LOGS.length);
    fixture.componentRef.setInput('currentPage', 1);
    fixture.componentRef.setInput('pageSize', 10);
    fixture.componentRef.setInput('totalPages', 1);
    fixture.detectChanges();
  });

  it('should create and render all rows in table', () => {
    expect(component).toBeTruthy();
    const rows = fixture.nativeElement.querySelectorAll('.table-row');
    expect(rows.length).toBe(INITIAL_AUDIT_LOGS.length);
  });

  it('should emit selectLog when clicking a row or event ID', () => {
    let selectedLog: AuditLogItem | null = null;
    component.selectLog.subscribe((log) => (selectedLog = log));

    const eventBtn = fixture.nativeElement.querySelector('.event-id-btn');
    eventBtn.click();
    expect(selectedLog).toBeTruthy();
    expect(selectedLog?.id).toBe('EVT-128456');
  });

  it('should toggle action menu and handle status change', () => {
    const event = new MouseEvent('click');
    component.toggleActionMenu('EVT-128456', event);
    expect(component.openActionMenuId()).toBe('EVT-128456');

    let emittedStatus: { eventId: string; status: AuditEventStatus } | null =
      null;
    component.updateStatus.subscribe((s) => (emittedStatus = s));
    component.onStatusChange('EVT-128456', 'Reviewed', event);
    expect(emittedStatus).toEqual({
      eventId: 'EVT-128456',
      status: 'Reviewed',
    });
    expect(component.openActionMenuId()).toBeNull();
  });

  it('should emit sortChange on column click', () => {
    let sortedField: keyof AuditLogItem | null = null;
    component.sortChange.subscribe((f) => (sortedField = f));
    component.onSort('timestamp');
    expect(sortedField).toBe('timestamp');
  });

  it('should emit exportLogs and saveFilter', () => {
    let exported = false;
    let saved = false;
    component.exportLogs.subscribe(() => (exported = true));
    component.saveFilter.subscribe(() => (saved = true));

    const buttons = fixture.nativeElement.querySelectorAll(
      '.filter-actions-wrap .btn',
    );
    buttons[0].click(); // Export Logs
    buttons[1].click(); // Save Filter

    expect(exported).toBe(true);
    expect(saved).toBe(true);
  });
});
