import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditMetricsComponent } from './audit-metrics';
import { AUDIT_TOP_METRICS } from '../../data/super-admin-audit.data';

describe('AuditMetricsComponent', () => {
  let component: AuditMetricsComponent;
  let fixture: ComponentFixture<AuditMetricsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditMetricsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditMetricsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('metrics', AUDIT_TOP_METRICS);
    fixture.detectChanges();
  });

  it('should create and render all 6 metrics cards', () => {
    expect(component).toBeTruthy();
    const cards = fixture.nativeElement.querySelectorAll('.metric-card');
    expect(cards.length).toBe(6);
  });
});
