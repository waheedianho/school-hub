import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExportLogsModalComponent } from './export-logs-modal';
import { ExportAuditOptions } from '../../data/super-admin-audit.models';

describe('ExportLogsModalComponent', () => {
  let component: ExportLogsModalComponent;
  let fixture: ComponentFixture<ExportLogsModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExportLogsModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportLogsModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
  });

  it('should create and render dialog when isOpen is true', () => {
    expect(component).toBeTruthy();
    const dialog = fixture.nativeElement.querySelector('.modal-dialog');
    expect(dialog).toBeTruthy();
  });

  it('should emit closeModal on cancel', () => {
    let closed = false;
    component.closeModal.subscribe(() => (closed = true));
    component.onClose();
    expect(closed).toBe(true);
  });

  it('should emit exportExecuted on download with correct options', () => {
    const captured: ExportAuditOptions[] = [];
    component.exportExecuted.subscribe((opts) => captured.push(opts));
    component.onExport();
    expect(captured.length).toBe(1);
    expect(captured[0].format).toBe('csv');
  });
});
