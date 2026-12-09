import { ActivityDay, UiTone } from '@school-hub/ui-elements';

export type AttendanceStatus = 'Present' | 'Late' | 'Absent';

export type AbsenceReasonCategory =
  | 'Medical / Clinic Appointment'
  | 'Family Emergency'
  | 'Educational Travel'
  | 'Other';

export type WeekdayId = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface ParentAttendanceLogEntry {
  id: string;
  date: string;
  dayLabel: string;
  status: AttendanceStatus;
  tone: UiTone;
  checkInTime: string;
  sessionSummary: string;
  note: string;
}

export interface ParentTimetableSlot {
  id: string;
  day: WeekdayId;
  timeRange: string;
  subject: string;
  teacher: string;
  mode: 'In-Person' | 'Live Online';
  locationOrPlatform: string;
  isNextLive?: boolean;
}

export interface ParentAbsenceNotice {
  id: string;
  childId: string;
  date: string;
  reasonCategory: AbsenceReasonCategory;
  notes: string;
  submittedAt: string;
  deliveryMode: 'Saved on this device (local preview)';
}

export interface ParentChildAttendanceData {
  childId: string;
  daysPresent: number;
  totalSchoolDays: number;
  absentDays: number;
  lateDays: number;
  liveClassesThisWeek: number;
  weekStrip: readonly ActivityDay[];
  logs: readonly ParentAttendanceLogEntry[];
  timetable: readonly ParentTimetableSlot[];
}
