import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParentChildSwitcherComponent } from './child-switcher';
import { LINKED_CHILDREN_DATA } from '../data/parent.data';

describe('ParentChildSwitcherComponent', () => {
  let component: ParentChildSwitcherComponent;
  let fixture: ComponentFixture<ParentChildSwitcherComponent>;

  beforeEach(async () => {
    window.localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ParentChildSwitcherComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ParentChildSwitcherComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('renders all linked children and marks the first child active by default', () => {
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.child-pill'),
    ) as HTMLButtonElement[];

    expect(buttons.length).toBe(LINKED_CHILDREN_DATA.length);
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false');
    expect(fixture.nativeElement.textContent).toContain(
      LINKED_CHILDREN_DATA[0].admissionNo,
    );
  });

  it('switches active child and updates metadata when another child pill is clicked', () => {
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.child-pill'),
    ) as HTMLButtonElement[];

    buttons[1].click();
    fixture.detectChanges();

    expect(component.activeChildId()).toBe(LINKED_CHILDREN_DATA[1].id);
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain(
      LINKED_CHILDREN_DATA[1].admissionNo,
    );
  });
});
