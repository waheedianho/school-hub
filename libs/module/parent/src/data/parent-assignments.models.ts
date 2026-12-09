import { UiTone } from '@school-hub/ui-elements';

export type ParentAssignmentStatus =
  | 'Pending'
  | 'Overdue'
  | 'Submitted'
  | 'Graded';

export type ParentAssignmentType =
  | 'Worksheet'
  | 'Portfolio Task'
  | 'Practical'
  | 'Homework';

export interface ParentAssignmentItem {
  id: string;
  childId: string;
  title: string;
  subject: string;
  subjectId: string;
  teacher: string;
  type: ParentAssignmentType;
  assignedDate: string;
  dueDate: string;
  status: ParentAssignmentStatus;
  tone: UiTone;
  instructions: string;
  homeSupportTip: string;
  scoreLabel?: string;
  teacherFeedback?: string;
  submittedAt?: string;
}
