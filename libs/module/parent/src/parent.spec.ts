import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { Parent } from './parent';
import { PARENT_PAGES } from './parent-pages.config';

describe('Parent', () => {
  let component: Parent;
  let fixture: ComponentFixture<Parent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Parent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { data: of({ page: PARENT_PAGES[0] }) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Parent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the placeholder card without duplicating the layout header', () => {
    expect(fixture.nativeElement.querySelector('h1')).toBeNull();
    expect(
      fixture.nativeElement
        .querySelector('section')
        ?.getAttribute('aria-label'),
    ).toBe(PARENT_PAGES[0].label);
    expect(fixture.nativeElement.textContent).toContain('Coming soon');
  });
});
