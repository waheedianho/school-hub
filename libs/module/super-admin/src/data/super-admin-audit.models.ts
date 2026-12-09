export type AuditRiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type AuditEventStatus = 'Success' | 'Failed' | 'Reviewed' | 'Flagged';

export type AuditModule =
  | 'Security'
  | 'Curriculum'
  | 'Assessments'
  | 'Billing'
  | 'Reports'
  | 'Institutions'
  | 'Settings'
  | 'Safeguarding'
  | 'Resources'
  | 'Users';

export type AuditTabId =
  | 'all'
  | 'user-actions'
  | 'security'
  | 'content'
  | 'assessments'
  | 'billing'
  | 'settings';

export interface AuditTab {
  id: AuditTabId;
  label: string;
  icon?: string;
  count?: number;
}

export interface AuditTopMetric {
  id: string;
  title: string;
  value: string;
  changeText: string;
  isPositive: boolean;
  icon: string;
  iconColor: string;
  bgColor: string;
}

export interface AuditLogItem {
  id: string; // e.g., EVT-128456
  timestamp: string; // e.g., May 31, 2025 11:24 AM
  isoTimestamp: string;
  actor: {
    name: string;
    initials: string;
    role: string;
    avatarColor?: string;
    userId?: string;
  };
  school: string; // e.g., Platform Wide, Greenfield Academy
  module: AuditModule;
  action: string; // e.g., Login Success, Failed Login Attempt
  riskLevel: AuditRiskLevel;
  ipAddress: string;
  status: AuditEventStatus;
  userAgent?: string;
  geoLocation?: string;
  sessionId?: string;
  details?: string;
  rawPayload?: Record<string, unknown>;
}

export interface ActivityBreakdownSlice {
  label: string;
  percentage: number;
  count: number;
  color: string;
}

export interface HighRiskAlert {
  id: string;
  title: string;
  subtitle: string;
  timeAgo: string;
  severity: 'high' | 'critical';
  eventId?: string;
}

export interface RecentConfigAudit {
  id: string;
  title: string;
  author: string;
  timeAgo: string;
}

export interface AuditVolumeDataPoint {
  date: string;
  volume: number;
}

export interface ReviewTimeDataPoint {
  date: string;
  hours: number;
}

export interface SuspiciousRateDataPoint {
  date: string;
  rate: number;
}

export interface ExportAuditOptions {
  format: 'csv' | 'json' | 'pdf';
  dateRange: string;
  includeRawPayload: boolean;
  filterByCurrentView: boolean;
}
