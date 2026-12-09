export type SupportPlanStatus = 'Active' | 'Monitoring' | 'Completed';

export interface SupportActionStep {
  id: string;
  label: string;
  completedBySchool: boolean;
}

export interface ParentSupportPlan {
  id: string;
  childId: string;
  title: string;
  subject: string;
  subjectSlug: string;
  leadStaff: string;
  leadRole: string;
  status: SupportPlanStatus;
  targetGoal: string;
  startedLabel: string;
  nextReviewLabel: string;
  progressPercent: number;
  summary: string;
  strategies: readonly SupportActionStep[];
  homeSupportTip: string;
}

export type MeetingStatus =
  | 'Confirmed'
  | 'Pending Response'
  | 'Reschedule Requested'
  | 'Cancelled'
  | 'Completed';

export type MeetingMode = 'In-Person' | 'Video Call' | 'Hybrid (Room or Video)';

export interface ParentMeetingItem {
  id: string;
  childId: string;
  title: string;
  withWhom: string;
  role: string;
  dateTimeLabel: string;
  durationLabel: string;
  mode: MeetingMode;
  locationOrLink: string;
  status: MeetingStatus;
  agenda: string;
  notesOrOutcome?: string;
}

export type MeetingRequestTopic =
  | 'Academic Support Review'
  | 'Subject Progress Check-In'
  | 'Attendance & Pastoral Care'
  | 'General Parent-Teacher Conference';

export interface LocalMeetingRequest {
  id: string;
  childId: string;
  topic: MeetingRequestTopic;
  preferredWith: string;
  preferredSlotLabel: string;
  preferredMode: MeetingMode;
  notes: string;
  createdAtLabel: string;
}
