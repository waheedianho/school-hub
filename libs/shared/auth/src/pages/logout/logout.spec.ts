import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthStore } from '../../services/auth.store';
import { LogoutComponent } from './logout';

describe('LogoutComponent', () => {
  let fixture: ComponentFixture<LogoutComponent>;
  let authStore: AuthStore;

  beforeEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [LogoutComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    authStore = TestBed.inject(AuthStore);
    await authStore.signIn({
      email: 'tunde.a@learno.com',
      password: 'demo-password',
    });

    fixture = TestBed.createComponent(LogoutComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('signs out on mount and shows the signed-out user confirmation', () => {
    expect(authStore.isAuthenticated()).toBe(false);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('You are signed out');
    expect(compiled.textContent).toContain('Mr. Tunde A.');
  });
});
