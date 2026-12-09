import { LinkedChild, ParentProfile } from './parent.models';

export const DEFAULT_PARENT_PROFILE: ParentProfile = {
  id: 'par-2081',
  name: 'Mrs. Ngozi Okafor',
  email: 'ngozi.okafor@learno.school',
  phone: '+234 802 333 4455',
  relationship: 'Mother / Primary Guardian',
  avatarUrl: 'images/admin.png',
  schoolId: 'sch-lagos-01',
  schoolName: 'Learno International Academy',
};

export const LINKED_CHILDREN_DATA: LinkedChild[] = [
  {
    id: 'lrn-002',
    name: 'Daniel Okafor',
    firstName: 'Daniel',
    admissionNo: 'JSS1A/2024/002',
    className: 'JSS 1A',
    classTeacher: 'Mrs. Fatima Yusuf',
    initials: 'DO',
    avatarColor: '#4f46e5',
    attendanceRate: 88,
    averageScore: 68,
    status: 'Needs Support',
    pendingTasksCount: 3,
    pendingConsentsCount: 1,
    unreadMessagesCount: 2,
    upcomingMeetingsCount: 1,
  },
  {
    id: 'lrn-014',
    name: 'Chidinma Okafor',
    firstName: 'Chidinma',
    admissionNo: 'JSS3B/2023/014',
    className: 'JSS 3B',
    classTeacher: 'Mrs. Adesina M.',
    initials: 'CO',
    avatarColor: '#0ea5e9',
    attendanceRate: 96,
    averageScore: 84,
    status: 'Active',
    pendingTasksCount: 1,
    pendingConsentsCount: 0,
    unreadMessagesCount: 1,
    upcomingMeetingsCount: 0,
  },
];
