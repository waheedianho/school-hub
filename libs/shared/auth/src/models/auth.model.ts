import { ThemeConfig } from '@school-hub/theming';

export type UserRole =
  | 'student'
  | 'teacher'
  | 'parent'
  | 'school_admin'
  | 'super_admin';

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  student: 'Learner',
  teacher: 'Teacher / Tutor',
  parent: 'Parent / Guardian',
  school_admin: 'School Admin',
  super_admin: 'Platform Owner',
};

export const ROLE_ROUTE_PREFIXES: Record<UserRole, string> = {
  student: '/student',
  teacher: '/teacher',
  parent: '/parent/dashboard',
  school_admin: '/school-admin',
  super_admin: '/super-admin',
};

export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  student: '/student/dashboard',
  teacher: '/teacher/dashboard',
  parent: '/parent/dashboard',
  school_admin: '/school-admin/dashboard',
  super_admin: '/super-admin/dashboard',
};

export const ROLE_PROFILE_ROUTES: Record<
  UserRole,
  { profileRoute: string; settingsRoute: string }
> = {
  student: {
    profileRoute: '/student/profile',
    settingsRoute: '/student/settings',
  },
  teacher: {
    profileRoute: '/teacher/settings',
    settingsRoute: '/teacher/settings',
  },
  parent: {
    profileRoute: '/parent/profile',
    settingsRoute: '/parent/settings',
  },
  school_admin: {
    profileRoute: '/school-admin/settings',
    settingsRoute: '/school-admin/settings',
  },
  super_admin: {
    profileRoute: '/super-admin/system-settings',
    settingsRoute: '/super-admin/system-settings',
  },
};

export interface TenantBranding {
  schoolId: string;
  schoolName: string;
  schoolLogoUrl?: string;
  theme?: Partial<ThemeConfig>;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  roles: UserRole[];
  activeRole: UserRole;
  roleTitle?: string;
  schoolId?: string;
  schoolName?: string;
}

export interface AuthSession {
  user: AuthUser;
  accessToken?: string;
  expiresAt?: string;
  branding?: TenantBranding;
  mode: 'local-demo' | 'api';
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
  preferredRole?: UserRole;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface AuthActionResult {
  success: boolean;
  message: string;
  isLocalSimulation: boolean;
}

export interface DemoAccountPreset {
  role: UserRole;
  label: string;
  email: string;
  password: string;
  user: AuthUser;
  branding?: TenantBranding;
}
