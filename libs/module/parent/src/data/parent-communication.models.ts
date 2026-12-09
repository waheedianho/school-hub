import { ChatMessage, UiTone } from '@school-hub/ui-elements';

export type ParentConversationType = 'teacher' | 'admin';

export interface ParentConversationThread {
  id: string;
  childId: string;
  name: string;
  roleTitle: string;
  subjectOrDepartment: string;
  type: ParentConversationType;
  initials: string;
  avatarColor: string;
  unreadCount: number;
  lastUpdated: string;
  messages: readonly ChatMessage[];
}

export type AnnouncementCategory =
  | 'Academics'
  | 'Attendance'
  | 'Events'
  | 'General'
  | 'Emergency';

export interface ParentAnnouncementItem {
  id: string;
  title: string;
  category: AnnouncementCategory;
  priority: 'Urgent' | 'High' | 'Normal';
  tone: UiTone;
  audienceLabel: string;
  childIds: readonly string[] | 'all';
  sentBy: string;
  publishedAt: string;
  channels: readonly ('In-App' | 'Email' | 'SMS')[];
  summary: string;
  body: string;
  attachmentName?: string;
  attachmentContent?: string;
  actionRoute?: string;
  actionLabel?: string;
}
