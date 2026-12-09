export type CalendarCategory =
  | 'Exams & Tests'
  | 'Holidays & Breaks'
  | 'Meetings & Events'
  | 'Academic Milestones';

export interface SchoolCalendarEvent {
  id: string;
  date: string;
  dateDisplay: string;
  timeOrWindow: string;
  title: string;
  category: CalendarCategory;
  audienceLabel: string;
  childIds: 'all' | readonly string[];
  locationOrNote: string;
  description: string;
  actionRoute?: string;
  actionLabel?: string;
}

export interface TermMilestoneItem {
  id: string;
  label: string;
  windowLabel: string;
  category: CalendarCategory;
}

export interface LocalCalendarReminder {
  id: string;
  childId: string;
  date: string;
  title: string;
  note: string;
  createdAtLabel: string;
}
