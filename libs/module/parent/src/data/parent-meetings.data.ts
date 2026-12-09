import { ParentMeetingItem, ParentSupportPlan } from './parent-meetings.models';

export const PARENT_SUPPORT_PLANS_DATA: ParentSupportPlan[] = [
  {
    id: 'sup-002-1',
    childId: 'lrn-002',
    title: 'Mathematics Remediation & Word-Problem Support Plan',
    subject: 'Mathematics',
    subjectSlug: 'mathematics',
    leadStaff: 'Mrs. Fatima Yusuf',
    leadRole: 'Class & Maths Teacher',
    status: 'Active',
    targetGoal:
      'Lift Mathematics mastery from 62% to 75%+ before Term 3 examinations.',
    startedLabel: 'Started Apr 28, 2025',
    nextReviewLabel: 'Review: Thu, May 22, 2025',
    progressPercent: 60,
    summary:
      'Twice-weekly guided word-problem clinics focusing on multi-step fractions, ratio bars, and timed worked examples.',
    strategies: [
      {
        id: 'step-002-1a',
        label: 'Baseline diagnostic completed (fractions & ratios)',
        completedBySchool: true,
      },
      {
        id: 'step-002-1b',
        label: 'Weekly visual bar-model scaffolding in small group',
        completedBySchool: true,
      },
      {
        id: 'step-002-1c',
        label: 'Checkpoint quiz on two-step word problems',
        completedBySchool: false,
      },
    ],
    homeSupportTip:
      'Ask Daniel to underline key quantities and explain his first step aloud before solving homework problems.',
  },
  {
    id: 'sup-002-2',
    childId: 'lrn-002',
    title: 'Timed Reading & Comprehension Pacing',
    subject: 'English Language',
    subjectSlug: 'english',
    leadStaff: 'Mr. Tunde Adewale',
    leadRole: 'English Teacher',
    status: 'Monitoring',
    targetGoal:
      'Maintain 75%+ accuracy on 20-minute structured comprehension passages.',
    startedLabel: 'Started Apr 14, 2025',
    nextReviewLabel: 'Review: Mon, Jun 2, 2025',
    progressPercent: 78,
    summary:
      'Structured paragraph summarisation prompts during class reading sessions with weekly vocabulary flashcards.',
    strategies: [
      {
        id: 'step-002-2a',
        label: 'Introduced 3-line summary margin technique',
        completedBySchool: true,
      },
      {
        id: 'step-002-2b',
        label: 'Monitor mid-term timed essay outline completion',
        completedBySchool: false,
      },
    ],
    homeSupportTip:
      'Spend 15 minutes twice a week discussing one short story paragraph with Daniel.',
  },
  {
    id: 'sup-014-1',
    childId: 'lrn-014',
    title: 'JSS 3 Mathematics & Mock Extension Track',
    subject: 'Mathematics',
    subjectSlug: 'mathematics',
    leadStaff: 'Mrs. Adesina M.',
    leadRole: 'Class & Maths Teacher',
    status: 'Active',
    targetGoal:
      'Sustain top-quartile 85%+ mastery across quadratic expressions and geometry proofs.',
    startedLabel: 'Started Apr 21, 2025',
    nextReviewLabel: 'Review: Wed, Jun 4, 2025',
    progressPercent: 86,
    summary:
      'Extension problem sets and past-paper pacing drills to prepare Chidinma for JSS 3 mock examinations.',
    strategies: [
      {
        id: 'step-014-1a',
        label: 'Issued JSS 3 extension problem bank (Weeks 1–4)',
        completedBySchool: true,
      },
      {
        id: 'step-014-1b',
        label: 'Complete timed quadratic factorisation mock clinic',
        completedBySchool: false,
      },
    ],
    homeSupportTip:
      'Encourage Chidinma to review marked extension proofs on weekends without rushing her weekday schedule.',
  },
  {
    id: 'sup-014-2',
    childId: 'lrn-014',
    title: 'Science Fair Group Presentation Readiness',
    subject: 'Integrated Science',
    subjectSlug: 'science',
    leadStaff: 'Mr. Paul Okonkwo',
    leadRole: 'Science Lead',
    status: 'Completed',
    targetGoal:
      'Deliver genetics & variation group lab presentation to JSS 3 science cohort.',
    startedLabel: 'Started Apr 7, 2025',
    nextReviewLabel: 'Completed May 18, 2025',
    progressPercent: 100,
    summary:
      'Completed team experiment design, data slide review, and oral Q&A rehearsal ahead of schedule.',
    strategies: [
      {
        id: 'step-014-2a',
        label: 'Submitted group lab chart & hypothesis rubric',
        completedBySchool: true,
      },
      {
        id: 'step-014-2b',
        label: 'Awarded Distinction rubric note on oral delivery',
        completedBySchool: true,
      },
    ],
    homeSupportTip:
      'No extra remediation needed—celebrate strong analytical leadership with Chidinma.',
  },
];

export const PARENT_MEETINGS_DATA: ParentMeetingItem[] = [
  {
    id: 'mtg-002-1',
    childId: 'lrn-002',
    title: 'Maths Support Check-In',
    withWhom: 'Mrs. Fatima Yusuf',
    role: 'Class Teacher · JSS 1A',
    dateTimeLabel: 'Thu, May 22, 2025 · 10:00 AM',
    durationLabel: '25 mins',
    mode: 'Hybrid (Room or Video)',
    locationOrLink: 'School Conference Room / Video Link',
    status: 'Confirmed',
    agenda:
      'Review Daniel’s first three weeks in the Mathematics remediation plan, confirm Tuesday/Thursday clinic pickup arrangements, and align home word-problem practice.',
  },
  {
    id: 'mtg-002-2',
    childId: 'lrn-002',
    title: 'Mid-Term Pastoral & Attendance Follow-Up',
    withWhom: 'Dr. Folake Adeyemi & Mrs. Fatima Yusuf',
    role: 'Safeguarding Lead & Class Teacher',
    dateTimeLabel: 'Tue, May 27, 2025 · 1:30 PM',
    durationLabel: '20 mins',
    mode: 'Video Call',
    locationOrLink:
      'Guardian Video Briefing Room (link sent upon confirmation)',
    status: 'Pending Response',
    agenda:
      'Confirm morning punctuality target (above 90%) and review excused clinic absences recorded in Term 3.',
  },
  {
    id: 'mtg-002-3',
    childId: 'lrn-002',
    title: 'Term 2 End-of-Term Academic Review',
    withWhom: 'Mrs. Fatima Yusuf',
    role: 'Class Teacher · JSS 1A',
    dateTimeLabel: 'Fri, Mar 21, 2025 · 11:30 AM',
    durationLabel: '20 mins',
    mode: 'In-Person',
    locationOrLink: 'JSS 1A Homeroom, Block B',
    status: 'Completed',
    agenda:
      'Evaluated Term 2 report card outcomes across Mathematics, English, and Basic Science.',
    notesOrOutcome:
      'Agreed to enroll Daniel in Term 3 Mathematics after-school remediation and track weekly fraction worksheets.',
  },
  {
    id: 'mtg-014-1',
    childId: 'lrn-014',
    title: 'JSS 3 Mock Readiness & Subject Check-In',
    withWhom: 'Mrs. Adesina M.',
    role: 'Class Teacher · JSS 3B',
    dateTimeLabel: 'Thu, Apr 17, 2025 · 2:00 PM',
    durationLabel: '20 mins',
    mode: 'Video Call',
    locationOrLink: 'Completed online session',
    status: 'Completed',
    agenda:
      'Reviewed Term 3 mock assessment timetable, extension study load, and science fair commitments.',
    notesOrOutcome:
      'Chidinma is comfortably above the 80% benchmark across all core subjects; no extra intervention required.',
  },
];

export const MEETING_STAFF_BY_CHILD: Record<string, readonly string[]> = {
  'lrn-002': [
    'Mrs. Fatima Yusuf (Class & Mathematics Teacher)',
    'Mr. Tunde Adewale (English Language Teacher)',
    'Mrs. Nkechi Okoro (Basic Science Teacher)',
    'Dr. Folake Adeyemi (Safeguarding & Pastoral Lead)',
  ],
  'lrn-014': [
    'Mrs. Adesina M. (Class & Mathematics Teacher)',
    'Mr. Paul Okonkwo (Integrated Science Teacher)',
    'Mr. Tunde Adewale (English Language Teacher)',
    'Dr. Folake Adeyemi (Safeguarding & Pastoral Lead)',
  ],
};
