import {
  ParentConsentItem,
  SafeguardingPolicyItem,
} from './parent-consents.models';

export const PARENT_CONSENTS_DATA: ParentConsentItem[] = [
  {
    id: 'con-002-1',
    childId: 'lrn-002',
    title: 'JSS 1 Mathematics Remediation Clinic Consent',
    category: 'Academic Support',
    status: 'Pending',
    requestedBy: 'Mrs. Fatima Yusuf · Mathematics & Academic Support',
    dueOrUpdatedLabel: 'Response requested by May 22, 2025',
    summary:
      'Permission for Daniel to attend after-school small-group Mathematics enrichment every Tuesday and Thursday (3:15 PM – 4:00 PM).',
    fullTerms:
      'Small-group sessions hold in JSS Block A1 with supervised dismissal at 4:00 PM. Guardians must ensure prompt pick-up or authorised bus arrangement. Participation is optional and may be withdrawn at any time.',
    requiredFor: 'Term 3 After-School Remediation Clinic',
  },
  {
    id: 'con-002-2',
    childId: 'lrn-002',
    title: 'Photo & School Media Consent (2024/2025)',
    category: 'Media & Privacy',
    status: 'Granted',
    requestedBy: 'School Admin · Safeguarding Office',
    dueOrUpdatedLabel: 'Granted Sep 9, 2024',
    summary:
      'Consent for classroom learning photos and school yearbook appearances in internal school publications.',
    fullTerms:
      'Covers internal school newsletters, printed yearbook, and secure guardian portal highlights. No learner full names or personal contact details are published publicly without separate written approval.',
    requiredFor: 'School Publications & Internal Media',
  },
  {
    id: 'con-002-3',
    childId: 'lrn-002',
    title: 'Science Discovery Centre Field Trip',
    category: 'Excursions & Activities',
    status: 'Granted',
    requestedBy: 'Mrs. Nkechi Okoro · Basic Science',
    dueOrUpdatedLabel: 'Granted Apr 28, 2025',
    summary:
      'Day excursion consent for JSS 1A supervised educational visit with school transport and first-aid staff.',
    fullTerms:
      'Supervised school coach transport departs 8:30 AM and returns 2:30 PM. Two staff members and the school nurse accompany the cohort throughout the visit.',
    requiredFor: 'Term 3 Practical Science Excursion',
  },
  {
    id: 'con-002-4',
    childId: 'lrn-002',
    title: 'Portal & Communication Data Privacy Notice',
    category: 'Media & Privacy',
    status: 'Granted',
    requestedBy: 'Learno International Academy · Data Compliance',
    dueOrUpdatedLabel: 'Acknowledged Sep 9, 2024',
    summary:
      'Acknowledgement of educational record processing, logged teacher-parent messaging, and safeguarding audit policies.',
    fullTerms:
      'Academic assessments, attendance logs, and school-portal messages are retained securely for educational delivery and child-safety compliance in accordance with school policy.',
    requiredFor: 'Parent & Learner Portal Access',
  },
  {
    id: 'con-014-1',
    childId: 'lrn-014',
    title: 'JSS 3 Science Fair Photography & Showcase Consent',
    category: 'Media & Privacy',
    status: 'Granted',
    requestedBy: 'Mr. Paul Okonkwo · Integrated Science',
    dueOrUpdatedLabel: 'Granted May 2, 2025',
    summary:
      'Permission to feature Chidinma’s team genetics project board in the Term 3 STEM Showcase gallery.',
    fullTerms:
      'Covers project display photography within the school hall and internal parent newsletter. Guardians may withdraw consent at any time.',
    requiredFor: 'Term 3 STEM Showcase Gallery',
  },
  {
    id: 'con-014-2',
    childId: 'lrn-014',
    title: 'BECE Mock Clinic After-School Participation',
    category: 'Academic Support',
    status: 'Granted',
    requestedBy: 'Mrs. Adesina M. · JSS 3 Year Lead',
    dueOrUpdatedLabel: 'Granted Apr 30, 2025',
    summary:
      'Consent for Friday 1:00 PM – 2:00 PM mock revision clinic ahead of JSS 3 final examinations.',
    fullTerms:
      'Held on campus in JSS Block C2 under teacher supervision with standard afternoon dismissal.',
    requiredFor: 'JSS 3 Exam Preparation Clinic',
  },
  {
    id: 'con-014-3',
    childId: 'lrn-014',
    title: 'Portal & Communication Data Privacy Notice',
    category: 'Media & Privacy',
    status: 'Granted',
    requestedBy: 'Learno International Academy · Data Compliance',
    dueOrUpdatedLabel: 'Acknowledged Sep 9, 2024',
    summary:
      'Acknowledgement of educational record processing, logged teacher-parent messaging, and safeguarding audit policies.',
    fullTerms:
      'Academic assessments, attendance logs, and school-portal messages are retained securely for educational delivery and child-safety compliance.',
    requiredFor: 'Parent & Learner Portal Access',
  },
];

export const SCHOOL_SAFEGUARDING_CONTACT = {
  leadName: 'Dr. Folake Adeyemi',
  leadRole: 'Designated Safeguarding Lead & School Admin',
  email: 'safeguarding@learno.school',
  phone: '+234 800 555 0199',
  hours: 'Mon – Fri · 7:30 AM – 4:30 PM WAT',
};

export const SCHOOL_SAFEGUARDING_POLICIES: readonly SafeguardingPolicyItem[] = [
  {
    id: 'pol-1',
    label: 'Parental Consent Required',
    status: 'Enabled',
    tone: 'green',
  },
  {
    id: 'pol-2',
    label: 'Photo / Media Consent Required',
    status: 'Enabled',
    tone: 'green',
  },
  {
    id: 'pol-3',
    label: 'Staff-Parent Communication Logging',
    status: 'Active',
    tone: 'blue',
  },
];
