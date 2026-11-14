import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SaveFilterModalComponent } from './save-filter-modal';

describe('SaveFilterModalComponent', () => {
  let component: SaveFilterModalComponent;
  let fixture: ComponentFixture<SaveFilterModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaveFilterModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SaveFilterModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('currentFilters', {
      School: 'Greenfield Academy',
      Risk: 'High',
    });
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

  it('should emit filterSaved on save with preset name', () => {
    const captured: string[] = [];
    component.filterSaved.subscribe((name) => captured.push(name));
    component.filterPresetName = 'Critical Security Events';
    component.onSave();
    expect(captured.length).toBe(1);
    expect(captured[0]).toBe('Critical Security Events');
  });
});
