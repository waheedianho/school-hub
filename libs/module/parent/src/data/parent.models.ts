export type ChildSupportStatus = 'Active' | 'Needs Support' | 'At Risk';

export interface LinkedChild {
  id: string;
  name: string;
  firstName: string;
  admissionNo: string;
  className: string;
  classTeacher: string;
  initials: string;
  avatarColor: string;
  attendanceRate: number;
  averageScore: number;
  status: ChildSupportStatus;
  pendingTasksCount: number;
  pendingConsentsCount: number;
  unreadMessagesCount: number;
  upcomingMeetingsCount: number;
}

export interface ParentProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  relationship: string;
  avatarUrl: string;
  schoolId: string;
  schoolName: string;
}

export interface ParentPortalSelection {
  version: number;
  activeChildId: string;
}
