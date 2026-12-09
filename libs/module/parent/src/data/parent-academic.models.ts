import { PerformancePoint, ScoreItem, UiTone } from '@school-hub/ui-elements';

export type AcademicTermId = 'term-3' | 'term-2' | 'term-1' | 'all';

export interface ParentSubjectProgressDetail {
  id: string;
  name: string;
  teacher: string;
  currentScore: number;
  previousTermScore: number;
  assessmentsCompleted: number;
  assessmentsTotal: number;
  tone: UiTone;
  statusLabel: string;
  strengthNote: string;
  focusArea: string;
  weeklyTrend: readonly PerformancePoint[];
  topics: readonly ScoreItem[];
}

export interface ParentTermSummary {
  termId: Exclude<AcademicTermId, 'all'>;
  label: string;
  averageScore: number;
  attendanceRate: number;
  assessmentsCompleted: number;
  assessmentsTotal: number;
}

export interface ParentChildAcademicData {
  childId: string;
  overallTrend: readonly PerformancePoint[];
  termSummaries: readonly ParentTermSummary[];
  subjects: readonly ParentSubjectProgressDetail[];
}

export interface ReportCardSubjectRow {
  subject: string;
  caScore: number;
  examScore: number;
  totalScore: number;
  grade: string;
  remark: string;
}

export interface ParentReportCard {
  id: string;
  childId: string;
  session: string;
  term: string;
  status: 'Approved' | 'In Moderation';
  publishedDate: string;
  overallScore: number;
  overallGrade: string;
  rankLabel: string;
  attendanceRate: number;
  classTeacherRemark: string;
  principalRemark: string;
  subjects: readonly ReportCardSubjectRow[];
}
