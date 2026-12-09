import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditSidebarComponent } from './audit-sidebar';
import {
  ACTIVITY_BREAKDOWN_SLICES,
  HIGH_RISK_ALERTS,
  RECENT_CONFIG_AUDITS,
} from '../../data/super-admin-audit.data';

describe('AuditSidebarComponent', () => {
  let component: AuditSidebarComponent;
  let fixture: ComponentFixture<AuditSidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditSidebarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditSidebarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('slices', ACTIVITY_BREAKDOWN_SLICES);
    fixture.componentRef.setInput('alerts', HIGH_RISK_ALERTS);
    fixture.componentRef.setInput('recentAudits', RECENT_CONFIG_AUDITS);
    fixture.componentRef.setInput('totalLogs', 128456);
    fixture.detectChanges();
  });

  it('should create and render donut legend, alerts, and quick actions', () => {
    expect(component).toBeTruthy();
    const legendRows = fixture.nativeElement.querySelectorAll('.legend-row');
    expect(legendRows.length).toBe(6);

    const alertItems = fixture.nativeElement.querySelectorAll('.alert-item');
    expect(alertItems.length).toBe(5);

    const configItems = fixture.nativeElement.querySelectorAll('.config-item');
    expect(configItems.length).toBe(5);

    const actionButtons = fixture.nativeElement.querySelectorAll('.action-btn');
    expect(actionButtons.length).toBe(4);
  });

  it('should emit quick action events', () => {
    let securityClicked = false;
    let reportClicked = false;
    let flaggedClicked = false;
    let retentionClicked = false;

    component.filterSecurity.subscribe(() => (securityClicked = true));
    component.downloadReport.subscribe(() => (reportClicked = true));
    component.reviewFlagged.subscribe(() => (flaggedClicked = true));
    component.openRetention.subscribe(() => (retentionClicked = true));

    const actionButtons = fixture.nativeElement.querySelectorAll('.action-btn');
    actionButtons[0].click();
    actionButtons[1].click();
    actionButtons[2].click();
    actionButtons[3].click();

    expect(securityClicked).toBe(true);
    expect(reportClicked).toBe(true);
    expect(flaggedClicked).toBe(true);
    expect(retentionClicked).toBe(true);
  });

  it('should compute valid dash array and offset for donut slices', () => {
    const dashArray = component.getDashArray(45.2);
    expect(dashArray).toContain('113.60');

    const offset = component.getDashOffset(0);
    expect(offset).toBe(-0);
  });
});
