import {
  ParentAnnouncementItem,
  ParentConversationThread,
} from './parent-communication.models';

export const PARENT_CONVERSATIONS_DATA: ParentConversationThread[] = [
  {
    id: 'pconv-002-1',
    childId: 'lrn-002',
    name: 'Mrs. Fatima Yusuf',
    roleTitle: 'Class Teacher · Mathematics',
    subjectOrDepartment: 'JSS 1A Mathematics',
    type: 'teacher',
    initials: 'FY',
    avatarColor: '#4f46e5',
    unreadCount: 2,
    lastUpdated: 'Today, 10:24 AM',
    messages: [
      {
        id: 'pm-1',
        name: 'Mrs. Fatima Yusuf',
        initials: 'FY',
        role: 'tutor',
        time: 'Yesterday, 4:10 PM',
        text: 'Good afternoon Mrs. Okafor. Daniel is participating actively in Mathematics this week and understands fraction equivalence well.',
        reactions: [
          { id: 'like', label: 'Helpful', icon: '👍', count: 1, active: false },
        ],
      },
      {
        id: 'pm-2',
        name: 'Mrs. Fatima Yusuf',
        initials: 'FY',
        role: 'tutor',
        time: 'Today, 10:24 AM',
        text: 'I have attached his latest worksheet review notes and the practice checklist for multi-step word problems ahead of Friday.',
        attachments: [
          {
            id: 'att-daniel-maths',
            name: 'Daniel_Okafor_Maths_Worksheet_Notes.txt',
            detail: 'Review summary',
          },
        ],
        reactions: [
          { id: 'heart', label: 'Thank', icon: '💜', count: 0, active: false },
          { id: 'like', label: 'Helpful', icon: '👍', count: 0, active: false },
        ],
      },
    ],
  },
  {
    id: 'pconv-002-2',
    childId: 'lrn-002',
    name: 'Mr. Tunde Adewale',
    roleTitle: 'English Language Tutor',
    subjectOrDepartment: 'JSS 1A English Language',
    type: 'teacher',
    initials: 'TA',
    avatarColor: '#0284c7',
    unreadCount: 0,
    lastUpdated: 'May 16',
    messages: [
      {
        id: 'pm-3',
        name: 'Mrs. Ngozi Okafor',
        initials: 'NO',
        role: 'you',
        time: 'May 15, 3:05 PM',
        text: 'Hello Mr. Tunde, thank you for the feedback on Daniel’s narrative essay draft. We will review punctuation together tonight.',
        reactions: [],
      },
      {
        id: 'pm-4',
        name: 'Mr. Tunde Adewale',
        initials: 'TA',
        role: 'tutor',
        time: 'May 16, 9:15 AM',
        text: 'You are welcome! His paragraph structure is already very clear—just a quick proofreading pass before final submission will help.',
        reactions: [
          { id: 'like', label: 'Helpful', icon: '👍', count: 1, active: true },
        ],
      },
    ],
  },
  {
    id: 'pconv-002-3',
    childId: 'lrn-002',
    name: 'School Administration',
    roleTitle: 'Academic & Attendance Office',
    subjectOrDepartment: 'Learno International Academy',
    type: 'admin',
    initials: 'SA',
    avatarColor: '#0f766e',
    unreadCount: 0,
    lastUpdated: 'May 14',
    messages: [
      {
        id: 'pm-5',
        name: 'School Administration',
        initials: 'SA',
        role: 'tutor',
        time: 'May 14, 11:20 AM',
        text: 'Your dental clinic notice for Daniel on May 14 has been recorded as an excused absence. Please review the Term 3 Mathematics Remediation Clinic consent in Consents & Safeguarding.',
        reactions: [],
      },
    ],
  },
  {
    id: 'pconv-014-1',
    childId: 'lrn-014',
    name: 'Mrs. Adesina M.',
    roleTitle: 'Class Teacher · Mathematics',
    subjectOrDepartment: 'JSS 3B Mathematics',
    type: 'teacher',
    initials: 'AM',
    avatarColor: '#059669',
    unreadCount: 1,
    lastUpdated: 'Yesterday, 2:45 PM',
    messages: [
      {
        id: 'pm-14-1',
        name: 'Mrs. Adesina M.',
        initials: 'AM',
        role: 'tutor',
        time: 'Yesterday, 2:45 PM',
        text: 'Good afternoon Mrs. Okafor. Chidinma scored 90% in her quadratic factorisation set. I have attached the JSS 3 mock preparation timetable for your reference.',
        attachments: [
          {
            id: 'att-chidinma-mock',
            name: 'JSS3_Maths_Mock_Schedule.txt',
            detail: 'Preparation timetable',
          },
        ],
        reactions: [
          { id: 'heart', label: 'Thank', icon: '💜', count: 0, active: false },
          { id: 'like', label: 'Helpful', icon: '👍', count: 0, active: false },
        ],
      },
    ],
  },
  {
    id: 'pconv-014-2',
    childId: 'lrn-014',
    name: 'Mr. Paul Okonkwo',
    roleTitle: 'Integrated Science Tutor',
    subjectOrDepartment: 'JSS 3B Science',
    type: 'teacher',
    initials: 'PO',
    avatarColor: '#0d9488',
    unreadCount: 0,
    lastUpdated: 'May 15',
    messages: [
      {
        id: 'pm-14-2',
        name: 'Mr. Paul Okonkwo',
        initials: 'PO',
        role: 'tutor',
        time: 'May 15, 4:00 PM',
        text: 'Chidinma led her science fair group presentation smoothly today. Please remind her to upload the final reference list by Friday.',
        reactions: [
          { id: 'like', label: 'Helpful', icon: '👍', count: 1, active: false },
        ],
      },
    ],
  },
];

export const PARENT_CONVERSATION_ATTACHMENTS: Record<
  string,
  { filename: string; content: string }
> = {
  'att-daniel-maths': {
    filename: 'Daniel_Okafor_Maths_Worksheet_Notes.txt',
    content: [
      'Student: Daniel Okafor (JSS 1A)',
      'Subject: Mathematics — Fractions & Word Problems',
      'Teacher: Mrs. Fatima Yusuf',
      '',
      'Strengths:',
      '- Equivalent fractions and simplification (76%)',
      '',
      'Practice Checklist:',
      '1. Underline known quantities and units before writing an equation.',
      '2. Convert mixed numbers to improper fractions first.',
      '3. Complete Questions 1–10 in the Fractions & Word Problems Worksheet.',
    ].join('\n'),
  },
  'att-chidinma-mock': {
    filename: 'JSS3_Maths_Mock_Schedule.txt',
    content: [
      'Student: Chidinma Okafor (JSS 3B)',
      'JSS 3 Mathematics Mock Preparation Timetable',
      'Teacher: Mrs. Adesina M.',
      '',
      '- Friday 1:00 PM WAT: Quadratic & Simultaneous Equations Clinic',
      '- Next Monday: Continuous Assessment Paper 1',
      '- Next Wednesday: Problem Solving Timed Drill',
    ].join('\n'),
  },
};

export const PARENT_MESSAGE_QUICK_TEMPLATES: readonly {
  id: string;
  label: string;
  text: string;
}[] = [
  {
    id: 'homework-followup',
    label: 'Ask about homework',
    text: 'Hello, could you share any extra revision tips we can practise at home for this week’s assignment?',
  },
  {
    id: 'clinic-notice',
    label: 'Planned absence update',
    text: 'Good day, please note that my child has a morning clinic appointment and may arrive after first period.',
  },
  {
    id: 'meeting-request',
    label: 'Request check-in',
    text: 'Thank you for the update. Would you be available for a brief 10-minute progress check-in this week?',
  },
];

export const PARENT_ANNOUNCEMENTS_DATA: ParentAnnouncementItem[] = [
  {
    id: 'ann-p-1',
    title: 'Third-Term Continuous Assessment Reminder',
    category: 'Academics',
    priority: 'High',
    tone: 'orange',
    audienceLabel: 'All Parents',
    childIds: 'all',
    sentBy: 'School Admin · Academic Office',
    publishedAt: 'May 19, 2025 · 09:00 AM',
    channels: ['In-App', 'Email'],
    summary:
      'Continuous assessments for Term 3 commence next Monday. Ensure learners complete revision worksheets.',
    body: 'Dear Parents and Guardians,\n\nPlease be reminded that continuous assessments for Term 3 commence next Monday across all Junior and Senior Secondary classes. Ensure learners have reviewed their lesson notes and completed pending revision worksheets.\n\nAssessment timetables are visible in the Attendance & Timetable section.',
    actionRoute: '/parent/assignments',
    actionLabel: 'Check Pending Homework',
  },
  {
    id: 'ann-p-2',
    title: 'JSS 1 Mathematics Remediation Clinic Consent',
    category: 'Academics',
    priority: 'High',
    tone: 'purple',
    audienceLabel: 'Selected Parents · JSS 1A',
    childIds: ['lrn-002'],
    sentBy: 'School Admin · Academic Support',
    publishedAt: 'May 18, 2025 · 10:30 AM',
    channels: ['In-App', 'Email'],
    summary:
      'Parental consent requested for Tuesday and Thursday afternoon small-group Mathematics enrichment clinic.',
    body: 'Dear Mrs. Okafor,\n\nDaniel has been invited to join the after-school JSS 1 small-group Mathematics clinic holding every Tuesday and Thursday from 3:15 PM to 4:00 PM. Please confirm or decline consent before May 22.',
    actionRoute: '/parent/consents',
    actionLabel: 'Review Consent Request',
  },
  {
    id: 'ann-p-3',
    title: 'PTA General Meeting Announcement — May 30, 2025',
    category: 'Events',
    priority: 'Normal',
    tone: 'blue',
    audienceLabel: 'All Parents',
    childIds: 'all',
    sentBy: 'Dr. Folake Adeyemi · School Admin',
    publishedAt: 'May 18, 2025 · 07:30 PM',
    channels: ['In-App', 'Email', 'SMS'],
    summary:
      'Term 3 Parent-Teacher Association (PTA) meeting holds Friday, May 30 at 4:00 PM in the School Hall.',
    body: 'The general Parent-Teacher Association (PTA) meeting for Term 3 is scheduled for Friday, May 30, 2025, at 4:00 PM in the School Hall.\n\nAgenda items include Term 3 academic pacing, STEM lab upgrades, and campus pick-up safety procedures.',
    attachmentName: 'Term3_PTA_Agenda.txt',
    attachmentContent:
      'Term 3 PTA Meeting Agenda\nDate: Friday, May 30, 2025\nTime: 4:00 PM\nVenue: Main School Hall\n\n1. Opening & Principal Remarks\n2. Term 3 Academic Review\n3. Safeguarding & Pick-up Protocols\n4. Open Parent Q&A',
    actionRoute: '/parent/calendar',
    actionLabel: 'View on School Calendar',
  },
  {
    id: 'ann-p-4',
    title: 'Statutory 85% Term Attendance Policy Notice',
    category: 'Attendance',
    priority: 'Normal',
    tone: 'teal',
    audienceLabel: 'All Parents',
    childIds: 'all',
    sentBy: 'School Admin · Student Welfare',
    publishedAt: 'May 16, 2025 · 11:00 AM',
    channels: ['In-App', 'SMS'],
    summary:
      'Reminder of the 85% minimum term attendance requirement and how to log planned clinic notices.',
    body: 'Dear Guardians,\n\nLearners are required to maintain at least 85% term attendance for examination eligibility. Please log planned clinic or travel absence notices ahead of time so class teachers can mark them appropriately.',
    actionRoute: '/parent/attendance',
    actionLabel: 'Open Attendance & Timetable',
  },
  {
    id: 'ann-p-5',
    title: 'JSS 3 BECE & Mock Readiness Briefing',
    category: 'Academics',
    priority: 'Normal',
    tone: 'green',
    audienceLabel: 'JSS 3 Parents · JSS 3B',
    childIds: ['lrn-014'],
    sentBy: 'Mrs. Adesina M. · JSS 3 Year Lead',
    publishedAt: 'May 15, 2025 · 02:15 PM',
    channels: ['In-App', 'Email'],
    summary:
      'Key mock dates, subject clinic times, and past-paper revision guidance for JSS 3 candidates.',
    body: 'Dear JSS 3 Parents,\n\nOur final mock revision clinics run across Mathematics, English Language, and Integrated Science over the next three weeks. Please encourage steady evening study routines without overloading learners.',
    actionRoute: '/parent/progress',
    actionLabel: 'View Academic Progress',
  },
  {
    id: 'ann-p-6',
    title: 'Friday Morning Assembly & Uniform Protocol',
    category: 'General',
    priority: 'Normal',
    tone: 'neutral',
    audienceLabel: 'All Students & Parents',
    childIds: 'all',
    sentBy: 'School Admin',
    publishedAt: 'May 14, 2025 · 08:00 AM',
    channels: ['In-App', 'Email'],
    summary:
      'Whole-school morning assembly begins promptly at 7:45 AM in the Main Auditorium.',
    body: 'Notice is hereby given that Friday morning assemblies commence at 7:45 AM prompt in the Main Auditorium. Learners should arrive by 7:40 AM in full formal school uniform.',
  },
];
