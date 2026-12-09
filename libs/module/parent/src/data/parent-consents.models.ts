import { UiTone } from '@school-hub/ui-elements';

export type ConsentStatus = 'Pending' | 'Granted' | 'Withdrawn';

export type ConsentCategory =
  | 'Academic Support'
  | 'Media & Privacy'
  | 'Excursions & Activities';

export interface ParentConsentItem {
  id: string;
  childId: string;
  title: string;
  category: ConsentCategory;
  status: ConsentStatus;
  requestedBy: string;
  dueOrUpdatedLabel: string;
  summary: string;
  fullTerms: string;
  requiredFor: string;
}

export type SafeguardingConcernCategory =
  | 'Communication Concern'
  | 'Bullying & Peer Safety'
  | 'Consent / Privacy Question'
  | 'General Welfare';

export interface ParentSafeguardingLog {
  id: string;
  childId: string;
  category: SafeguardingConcernCategory;
  details: string;
  loggedAt: string;
}

export interface SafeguardingPolicyItem {
  id: string;
  label: string;
  status: string;
  tone: UiTone;
}
