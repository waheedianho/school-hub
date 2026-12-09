import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditBottomMetricsComponent } from './audit-bottom-metrics';

describe('AuditBottomMetricsComponent', () => {
  let component: AuditBottomMetricsComponent;
  let fixture: ComponentFixture<AuditBottomMetricsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditBottomMetricsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditBottomMetricsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and render all 4 analytics cards', () => {
    expect(component).toBeTruthy();
    const cards = fixture.nativeElement.querySelectorAll('.analytics-card');
    expect(cards.length).toBe(4);
  });

  it('should calculate valid SVG polyline points and point arrays', () => {
    const data = [{ value: 10 }, { value: 20 }, { value: 30 }];
    const pointsStr = component.getPolylinePoints(data, 0, 40);
    expect(pointsStr).toContain('0.0');
    expect(pointsStr).toContain('220.0');

    const pts = component.getPointsArray(data, 0, 40);
    expect(pts.length).toBe(3);
    expect(pts[0].x).toBe(0);
    expect(pts[2].x).toBe(220);
  });
});
