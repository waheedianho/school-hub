import {
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HeaderUser } from '@school-hub/layout';
import { DEFAULT_THEME_CONFIG, ThemeService } from '@school-hub/theming';
import {
  AuthActionResult,
  AuthSession,
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  ROLE_HOME_ROUTES,
  ROLE_PROFILE_ROUTES,
  ROLE_ROUTE_PREFIXES,
  ResetPasswordRequest,
  USER_ROLE_LABELS,
  UserRole,
} from '../models/auth.model';
import { AUTH_CONFIG, AUTH_PROVIDER } from './auth-config';

@Injectable({
  providedIn: 'root',
})
export class AuthStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly config = inject(AUTH_CONFIG);
  private readonly provider = inject(AUTH_PROVIDER);
  private readonly themeService = inject(ThemeService);

  private readonly sessionState = signal<AuthSession | null>(
    this.restoreSession(),
  );
  private readonly lastSignedOutUserState = signal<AuthUser | null>(null);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly lockedState = signal<boolean>(false);

  readonly session = this.sessionState.asReadonly();
  readonly lastSignedOutUser = this.lastSignedOutUserState.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly isLocked = this.lockedState.asReadonly();

  readonly user = computed(() => this.sessionState()?.user ?? null);
  readonly isAuthenticated = computed(() => this.sessionState() !== null);
  readonly activeRole = computed(
    () => this.sessionState()?.user.activeRole ?? null,
  );
  readonly roles = computed(() => this.sessionState()?.user.roles ?? []);
  readonly accessToken = computed(
    () => this.sessionState()?.accessToken ?? null,
  );
  readonly schoolName = computed(
    () =>
      this.sessionState()?.branding?.schoolName ??
      this.sessionState()?.user.schoolName ??
      null,
  );
  readonly schoolLogoUrl = computed(
    () => this.sessionState()?.branding?.schoolLogoUrl ?? null,
  );
  readonly isDemoMode = computed(
    () => this.sessionState()?.mode === 'local-demo',
  );
  readonly homeRoute = computed(() => {
    const role = this.activeRole();
    return role ? ROLE_HOME_ROUTES[role] : this.config.loginRoute;
  });

  async signIn(request: LoginRequest): Promise<AuthSession> {
    this.loadingState.set(true);
    this.errorState.set(null);

    try {
      const session = await this.provider.signIn(request);
      this.sessionState.set(session);
      this.lastSignedOutUserState.set(null);
      this.lockedState.set(false);
      this.persistSession(session, Boolean(request.rememberMe));
      this.applySessionTheme(session);
      return session;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please verify your credentials.';
      this.errorState.set(message);
      throw err;
    } finally {
      this.loadingState.set(false);
    }
  }

  async signOut(): Promise<void> {
    this.loadingState.set(true);
    this.lastSignedOutUserState.set(this.sessionState()?.user ?? null);

    try {
      await this.provider.signOut();
    } finally {
      this.sessionState.set(null);
      this.lockedState.set(false);
      this.errorState.set(null);
      this.clearPersistedSession();
      if (isPlatformBrowser(this.platformId)) {
        this.themeService.setTheme(DEFAULT_THEME_CONFIG);
      }
      this.loadingState.set(false);
    }
  }

  lockScreen(): void {
    if (this.sessionState()) {
      this.lockedState.set(true);
    }
  }

  async unlockScreen(password: string): Promise<AuthActionResult> {
    const currentUser = this.user();
    if (!currentUser) {
      return {
        success: false,
        message: 'No active session to unlock.',
        isLocalSimulation: true,
      };
    }

    this.loadingState.set(true);
    try {
      const result = await this.provider.unlockScreen(password, currentUser);
      if (result.success) {
        this.lockedState.set(false);
      }
      return result;
    } finally {
      this.loadingState.set(false);
    }
  }

  switchRole(role: UserRole): boolean {
    const current = this.sessionState();
    if (!current || !current.user.roles.includes(role)) {
      return false;
    }

    const updated: AuthSession = {
      ...current,
      user: {
        ...current.user,
        activeRole: role,
      },
    };
    this.sessionState.set(updated);
    this.persistSession(updated, true);
    return true;
  }

  async requestPasswordReset(
    request: ForgotPasswordRequest,
  ): Promise<AuthActionResult> {
    this.loadingState.set(true);
    try {
      return await this.provider.requestPasswordReset(request);
    } finally {
      this.loadingState.set(false);
    }
  }

  async resetPassword(
    request: ResetPasswordRequest,
  ): Promise<AuthActionResult> {
    this.loadingState.set(true);
    try {
      return await this.provider.resetPassword(request);
    } finally {
      this.loadingState.set(false);
    }
  }

  clearError(): void {
    this.errorState.set(null);
  }

  hasRole(allowedRoles: readonly UserRole[]): boolean {
    const currentRole = this.activeRole();
    if (!currentRole) {
      return false;
    }
    return allowedRoles.includes(currentRole);
  }

  resolvePostLoginRoute(returnUrl?: string | null): string {
    const role = this.activeRole();
    if (!role) {
      return this.config.loginRoute;
    }

    const roleHome = ROLE_HOME_ROUTES[role];
    if (!returnUrl) {
      return roleHome;
    }

    const trimmed = returnUrl.trim();
    if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
      return roleHome;
    }

    const allowedPrefix = ROLE_ROUTE_PREFIXES[role];
    if (trimmed === allowedPrefix || trimmed.startsWith(`${allowedPrefix}/`)) {
      return trimmed;
    }

    return roleHome;
  }

  toHeaderUser(fallback: HeaderUser, expectedRole?: UserRole): HeaderUser {
    const activeUser = this.user();
    if (!activeUser) {
      return fallback;
    }
    if (expectedRole && activeUser.activeRole !== expectedRole) {
      return fallback;
    }

    const routes = ROLE_PROFILE_ROUTES[activeUser.activeRole];
    return {
      name: activeUser.name,
      role: activeUser.roleTitle || USER_ROLE_LABELS[activeUser.activeRole],
      avatarUrl: activeUser.avatarUrl || fallback.avatarUrl,
      profileRoute: routes.profileRoute,
      settingsRoute: routes.settingsRoute,
    };
  }

  private applySessionTheme(session: AuthSession): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    if (session.branding?.theme) {
      this.themeService.setTheme(session.branding.theme);
    }
  }

  private restoreSession(): AuthSession | null {
    if (
      !this.config.persistSessionInBrowser ||
      !isPlatformBrowser(this.platformId)
    ) {
      return null;
    }

    const raw =
      this.readFromStorage('localStorage') ??
      this.readFromStorage('sessionStorage');
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<AuthSession>;
      if (
        !parsed ||
        !parsed.user ||
        typeof parsed.user.id !== 'string' ||
        typeof parsed.user.email !== 'string' ||
        typeof parsed.user.activeRole !== 'string' ||
        !(parsed.user.activeRole in ROLE_HOME_ROUTES) ||
        !Array.isArray(parsed.user.roles)
      ) {
        this.clearPersistedSession();
        return null;
      }

      return {
        user: parsed.user,
        accessToken: parsed.accessToken,
        expiresAt: parsed.expiresAt,
        branding: parsed.branding,
        mode: parsed.mode === 'api' ? 'api' : 'local-demo',
      };
    } catch {
      this.clearPersistedSession();
      return null;
    }
  }

  private persistSession(session: AuthSession, rememberMe: boolean): void {
    if (
      !this.config.persistSessionInBrowser ||
      !isPlatformBrowser(this.platformId)
    ) {
      return;
    }

    const serialized = JSON.stringify(session);
    this.clearPersistedSession();
    try {
      const storage = rememberMe ? window.localStorage : window.sessionStorage;
      storage.setItem(this.config.storageKey, serialized);
    } catch {
      // Ignore storage quota / privacy mode failures gracefully.
    }
  }

  private clearPersistedSession(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      window.localStorage.removeItem(this.config.storageKey);
      window.sessionStorage.removeItem(this.config.storageKey);
    } catch {
      // Ignore unavailable storage.
    }
  }

  private readFromStorage(
    kind: 'localStorage' | 'sessionStorage',
  ): string | null {
    try {
      return window[kind].getItem(this.config.storageKey);
    } catch {
      return null;
    }
  }
}
