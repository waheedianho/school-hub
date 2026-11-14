import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditDetailModalComponent } from './audit-detail-modal';
import { INITIAL_AUDIT_LOGS } from '../../data/super-admin-audit.data';
import { AuditEventStatus } from '../../data/super-admin-audit.models';

describe('AuditDetailModalComponent', () => {
  let component: AuditDetailModalComponent;
  let fixture: ComponentFixture<AuditDetailModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditDetailModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditDetailModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('log', INITIAL_AUDIT_LOGS[0]);
    fixture.detectChanges();
  });

  it('should create and render event details when log is provided', () => {
    expect(component).toBeTruthy();
    const title = fixture.nativeElement.querySelector('#auditDetailTitle');
    expect(title.textContent).toContain('EVT-128456');
  });

  it('should emit closeModal when close button or Close is clicked', () => {
    let closed = false;
    component.closeModal.subscribe(() => (closed = true));
    component.onClose();
    expect(closed).toBe(true);
  });

  it('should emit statusUpdated when mark as reviewed is clicked', () => {
    let emitted: { eventId: string; status: AuditEventStatus } | null = null;
    component.statusUpdated.subscribe((s) => (emitted = s));
    component.onMarkReviewed();
    expect(emitted).toEqual({ eventId: 'EVT-128456', status: 'Reviewed' });
  });

  it('should emit statusUpdated when flag for review is clicked', () => {
    let emitted: { eventId: string; status: AuditEventStatus } | null = null;
    component.statusUpdated.subscribe((s) => (emitted = s));
    component.onFlagInvestigation();
    expect(emitted).toEqual({ eventId: 'EVT-128456', status: 'Flagged' });
  });
});
