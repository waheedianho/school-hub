import {
  AuthActionResult,
  AuthSession,
  AuthUser,
  DemoAccountPreset,
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
} from '../models/auth.model';

export interface AuthProvider {
  signIn(request: LoginRequest): Promise<AuthSession>;
  signOut(): Promise<void>;
  requestPasswordReset(
    request: ForgotPasswordRequest,
  ): Promise<AuthActionResult>;
  resetPassword(request: ResetPasswordRequest): Promise<AuthActionResult>;
  unlockScreen(password: string, user: AuthUser): Promise<AuthActionResult>;
}

export const DEMO_ACCOUNTS: DemoAccountPreset[] = [
  {
    role: 'student',
    label: 'Learner',
    email: 'amina.yusuf@learno.school',
    password: 'demo-password',
    user: {
      id: 'stu-1042',
      name: 'Amina Yusuf',
      email: 'amina.yusuf@learno.school',
      avatarUrl: 'images/admin.png',
      roles: ['student'],
      activeRole: 'student',
      roleTitle: 'JSS 2 Learner',
      schoolId: 'sch-lagos-01',
      schoolName: 'Learno International Academy',
    },
    branding: {
      schoolId: 'sch-lagos-01',
      schoolName: 'Learno International Academy',
    },
  },
  {
    role: 'teacher',
    label: 'Teacher',
    email: 'tunde.a@learno.com',
    password: 'demo-password',
    user: {
      id: 'tch-1024',
      name: 'Mr. Tunde A.',
      email: 'tunde.a@learno.com',
      avatarUrl: 'images/admin.png',
      roles: ['teacher', 'parent'],
      activeRole: 'teacher',
      roleTitle: 'English Language Tutor',
      schoolId: 'sch-lagos-01',
      schoolName: 'Learno International Academy',
    },
    branding: {
      schoolId: 'sch-lagos-01',
      schoolName: 'Learno International Academy',
    },
  },
  {
    role: 'parent',
    label: 'Parent',
    email: 'ngozi.okafor@learno.school',
    password: 'demo-password',
    user: {
      id: 'par-2081',
      name: 'Mrs. Ngozi Okafor',
      email: 'ngozi.okafor@learno.school',
      avatarUrl: 'images/admin.png',
      roles: ['parent'],
      activeRole: 'parent',
      roleTitle: 'Parent / Guardian',
      schoolId: 'sch-lagos-01',
      schoolName: 'Learno International Academy',
    },
  },
  {
    role: 'school_admin',
    label: 'School Admin',
    email: 'folake.adeyemi@learno.school',
    password: 'demo-password',
    user: {
      id: 'sad-3011',
      name: 'Dr. Folake Adeyemi',
      email: 'folake.adeyemi@learno.school',
      avatarUrl: 'images/admin.png',
      roles: ['school_admin'],
      activeRole: 'school_admin',
      roleTitle: 'School Administrator',
      schoolId: 'sch-lagos-01',
      schoolName: 'Learno International Academy',
    },
  },
  {
    role: 'super_admin',
    label: 'Super Admin',
    email: 'platform.owner@learno.com',
    password: 'demo-password',
    user: {
      id: 'spa-0001',
      name: 'Super Admin',
      email: 'platform.owner@learno.com',
      avatarUrl: 'images/admin.png',
      roles: ['super_admin'],
      activeRole: 'super_admin',
      roleTitle: 'Platform Owner',
    },
  },
];

/**
 * Local sample authentication provider for UI development and previews.
 * Replace this provider via DI (`{ provide: AUTH_PROVIDER, useClass: HttpAuthProvider }`)
 * once connected to your backend authentication API.
 */
export class LocalDemoAuthProvider implements AuthProvider {
  async signIn(request: LoginRequest): Promise<AuthSession> {
    const normalizedEmail = request.email.trim().toLowerCase();
    const password = request.password.trim();

    if (!normalizedEmail || !password) {
      throw new Error('Please enter both your email address and password.');
    }

    const matchedPreset = DEMO_ACCOUNTS.find(
      (preset) => preset.email.toLowerCase() === normalizedEmail,
    );

    if (matchedPreset) {
      const requestedRole =
        request.preferredRole &&
        matchedPreset.user.roles.includes(request.preferredRole)
          ? request.preferredRole
          : matchedPreset.user.activeRole;

      return {
        user: {
          ...matchedPreset.user,
          activeRole: requestedRole,
        },
        accessToken: `demo-token-${matchedPreset.user.id}`,
        branding: matchedPreset.branding,
        mode: 'local-demo',
      };
    }

    const role = request.preferredRole ?? 'student';
    const localName = normalizedEmail.split('@')[0] || 'SchoolHub User';

    return {
      user: {
        id: `demo-${role}`,
        name: formatDisplayName(localName),
        email: normalizedEmail,
        avatarUrl: 'images/admin.png',
        roles: [role],
        activeRole: role,
        schoolId: 'sch-demo-01',
        schoolName: 'Learno Demo School',
      },
      accessToken: `demo-token-${role}`,
      mode: 'local-demo',
    };
  }

  async signOut(): Promise<void> {
    // Local demo session has no remote session token to revoke.
  }

  async requestPasswordReset(
    request: ForgotPasswordRequest,
  ): Promise<AuthActionResult> {
    const email = request.email.trim();
    if (!email || !email.includes('@')) {
      return {
        success: false,
        message: 'Enter a valid email address.',
        isLocalSimulation: true,
      };
    }

    return {
      success: true,
      message: `Password reset preview triggered for ${email}. Email delivery requires a connected authentication service.`,
      isLocalSimulation: true,
    };
  }

  async resetPassword(
    request: ResetPasswordRequest,
  ): Promise<AuthActionResult> {
    if (!request.token.trim()) {
      return {
        success: false,
        message: 'A password reset token is required.',
        isLocalSimulation: true,
      };
    }
    if (request.newPassword.trim().length < 8) {
      return {
        success: false,
        message: 'Password must be at least 8 characters long.',
        isLocalSimulation: true,
      };
    }

    return {
      success: true,
      message:
        'Password updated in local preview only. Connect an authentication API to persist credential changes.',
      isLocalSimulation: true,
    };
  }

  async unlockScreen(
    password: string,
    user: AuthUser,
  ): Promise<AuthActionResult> {
    if (!password.trim() || !user.email) {
      return {
        success: false,
        message: 'Please enter your password to unlock.',
        isLocalSimulation: true,
      };
    }

    return {
      success: true,
      message: `Session unlocked for ${user.name} (local preview).`,
      isLocalSimulation: true,
    };
  }
}

function formatDisplayName(rawHandle: string): string {
  return rawHandle
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
