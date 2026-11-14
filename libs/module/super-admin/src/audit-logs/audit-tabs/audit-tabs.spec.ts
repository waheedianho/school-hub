import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditTabsComponent } from './audit-tabs';
import { AUDIT_TABS } from '../../data/super-admin-audit.data';

describe('AuditTabsComponent', () => {
  let component: AuditTabsComponent;
  let fixture: ComponentFixture<AuditTabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditTabsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditTabsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('tabs', AUDIT_TABS);
    fixture.componentRef.setInput('activeTab', 'all');
    fixture.detectChanges();
  });

  it('should create and render all 7 tabs', () => {
    expect(component).toBeTruthy();
    const tabButtons = fixture.nativeElement.querySelectorAll('.tab-btn');
    expect(tabButtons.length).toBe(7);
  });

  it('should emit tabChange when a tab is clicked', () => {
    let selected: string | undefined;
    component.tabChange.subscribe((id) => (selected = id));

    const tabButtons = fixture.nativeElement.querySelectorAll('.tab-btn');
    tabButtons[1].click(); // User Actions
    expect(selected).toBe('user-actions');
  });
});
