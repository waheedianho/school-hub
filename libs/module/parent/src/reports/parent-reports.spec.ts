import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ParentContextStore } from '../data/parent-context.store';
import { LINKED_CHILDREN_DATA } from '../data/parent.data';
import {
  PARENT_REPORT_ACK_STORAGE_KEY,
  ParentReportsComponent,
} from './parent-reports';

describe('ParentReportsComponent', () => {
  let fixture: ComponentFixture<ParentReportsComponent>;
  let component: ParentReportsComponent;
  let store: ParentContextStore;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentReportsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    store = TestBed.inject(ParentContextStore);
    fixture = TestBed.createComponent(ParentReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('defaults to the active child approved report card and switches with child selection', () => {
    expect(component.selectedReport()?.id).toBe('rep-002-t2');
    expect(fixture.nativeElement.textContent).toContain('Daniel Okafor');
    expect(fixture.nativeElement.textContent).toContain('15 / 28');

    store.selectChild(LINKED_CHILDREN_DATA[1].id);
    fixture.detectChanges();

    expect(component.selectedReport()?.id).toBe('rep-014-t2');
    expect(fixture.nativeElement.textContent).toContain('Chidinma Okafor');
    expect(fixture.nativeElement.textContent).toContain('4 / 24');
  });

  it('acknowledges receipt of an approved report card and persists locally', () => {
    component.acknowledgeReport();
    fixture.detectChanges();

    expect(component.acknowledgedAt()).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Receipt Acknowledged');
    expect(
      window.localStorage.getItem(PARENT_REPORT_ACK_STORAGE_KEY),
    ).toContain('rep-002-t2');
  });
});
