import {
  ActivityListItem,
  PerformancePoint,
  ProgressListItem,
  TaskListItem,
  UiTone,
} from '@school-hub/ui-elements';

export interface ParentPendingConsentSummary {
  id: string;
  title: string;
  dueLabel: string;
  statusLabel: string;
  tone: UiTone;
}

export interface ParentUpcomingMeetingSummary {
  id: string;
  title: string;
  withWhom: string;
  dateTimeLabel: string;
  channel: string;
  statusLabel: string;
}

export interface ParentTutorFeedbackSummary {
  subject: string;
  tutor: string;
  message: string;
  updatedLabel: string;
  tone: UiTone;
}

export interface ParentNextClassSummary {
  subject: string;
  topic: string;
  teacher: string;
  scheduleLabel: string;
}

export interface ParentChildDashboardData {
  childId: string;
  averageTrendText: string;
  attendanceNote: string;
  performanceTrend: readonly PerformancePoint[];
  subjectProgress: readonly ProgressListItem[];
  upcomingTasks: readonly TaskListItem[];
  pendingConsents: readonly ParentPendingConsentSummary[];
  upcomingMeeting: ParentUpcomingMeetingSummary | null;
  latestFeedback: ParentTutorFeedbackSummary;
  recentNotices: readonly ActivityListItem[];
  nextClass: ParentNextClassSummary;
}
