import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideAuth } from '../../services/auth-config';
import { DEMO_ACCOUNTS } from '../../services/auth-provider';
import { AuthStore } from '../../services/auth.store';
import { SignInComponent } from './sign-in';

describe('SignInComponent', () => {
  let component: SignInComponent;
  let fixture: ComponentFixture<SignInComponent>;
  let router: Router;
  let authStore: AuthStore;

  beforeEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [SignInComponent],
      providers: [provideRouter([]), provideAuth({ enforceGuards: false })],
    }).compileComponents();

    fixture = TestBed.createComponent(SignInComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    authStore = TestBed.inject(AuthStore);
    fixture.detectChanges();
  });

  it('shows validation error when submitted with empty credentials', async () => {
    await component.onSubmit();
    fixture.detectChanges();

    expect(component.validationError()).toContain('Enter both your email');
    expect(authStore.isAuthenticated()).toBe(false);
  });

  it('fills preset credentials and routes teacher login to /teacher/dashboard', async () => {
    const navigateSpy = vi
      .spyOn(router, 'navigateByUrl')
      .mockResolvedValue(true);
    const teacherPreset = DEMO_ACCOUNTS.find((a) => a.role === 'teacher');
    expect(teacherPreset).toBeDefined();

    if (teacherPreset) {
      component.selectDemoPreset(teacherPreset);
    }
    await component.onSubmit();
    fixture.detectChanges();

    expect(authStore.isAuthenticated()).toBe(true);
    expect(authStore.activeRole()).toBe('teacher');
    expect(navigateSpy).toHaveBeenCalledWith('/teacher/dashboard');
  });
});
