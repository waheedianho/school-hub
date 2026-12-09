import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  DashboardCardComponent,
  FeedbackNoteComponent,
  FilterTab,
  FilterTabsComponent,
  PerformanceChartComponent,
  ProgressBarComponent,
  ScoreItem,
  ScoreTableComponent,
  StatusBadgeComponent,
  SummaryStatComponent,
  UiTone,
} from '@school-hub/ui-elements';
import { map } from 'rxjs';
import { PARENT_ACADEMIC_BY_CHILD } from '../data/parent-academic.data';
import {
  AcademicTermId,
  ParentChildAcademicData,
  ParentSubjectProgressDetail,
} from '../data/parent-academic.models';
import { ParentContextStore } from '../data/parent-context.store';

const VALID_TERMS: readonly AcademicTermId[] = [
  'term-3',
  'term-2',
  'term-1',
  'all',
];

@Component({
  selector: 'school-hub-parent-progress',
  standalone: true,
  imports: [
    RouterLink,
    SummaryStatComponent,
    DashboardCardComponent,
    FilterTabsComponent,
    PerformanceChartComponent,
    ScoreTableComponent,
    FeedbackNoteComponent,
    ProgressBarComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './parent-progress.html',
  styleUrl: './parent-progress.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentProgressComponent {
  private readonly parentContext = inject(ParentContextStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly queryParams = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => ({
        subject: params.get('subject') ?? 'all',
        term: params.get('term') ?? 'term-3',
      })),
    ),
    { initialValue: { subject: 'all', term: 'term-3' } },
  );

  readonly activeChild = this.parentContext.activeChild;

  readonly academic = computed<ParentChildAcademicData>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return (
      PARENT_ACADEMIC_BY_CHILD[childId] ?? PARENT_ACADEMIC_BY_CHILD['lrn-002']
    );
  });

  readonly selectedTerm = computed<AcademicTermId>(() => {
    const candidate = this.queryParams().term as AcademicTermId;
    return VALID_TERMS.includes(candidate) ? candidate : 'term-3';
  });

  readonly selectedSubjectId = computed<string>(() => {
    const candidate = this.queryParams().subject;
    if (candidate === 'all') return 'all';
    return this.academic().subjects.some((s) => s.id === candidate)
      ? candidate
      : 'all';
  });

  readonly subjectTabs = computed<FilterTab[]>(() => [
    {
      id: 'all',
      label: 'All Subjects',
      count: this.academic().subjects.length,
    },
    ...this.academic().subjects.map((subject) => ({
      id: subject.id,
      label: subject.name,
    })),
  ]);

  readonly selectedSubject = computed<ParentSubjectProgressDetail | null>(
    () => {
      const id = this.selectedSubjectId();
      if (id === 'all') return null;
      return this.academic().subjects.find((s) => s.id === id) ?? null;
    },
  );

  readonly activeTermSummary = computed(() => {
    const term = this.selectedTerm();
    const summaries = this.academic().termSummaries;
    if (term === 'all') {
      const total = summaries.reduce((sum, item) => sum + item.averageScore, 0);
      const att = summaries.reduce((sum, item) => sum + item.attendanceRate, 0);
      const completed = summaries.reduce(
        (sum, item) => sum + item.assessmentsCompleted,
        0,
      );
      const max = summaries.reduce(
        (sum, item) => sum + item.assessmentsTotal,
        0,
      );
      return {
        label: 'All 2024/2025 Terms',
        averageScore: Math.round(total / summaries.length),
        attendanceRate: Math.round(att / summaries.length),
        assessmentsCompleted: completed,
        assessmentsTotal: max,
      };
    }
    return summaries.find((item) => item.termId === term) ?? summaries[0];
  });

  readonly displayedAverage = computed(() => {
    const subject = this.selectedSubject();
    if (subject) {
      return this.selectedTerm() === 'term-2'
        ? subject.previousTermScore
        : subject.currentScore;
    }
    return this.activeTermSummary().averageScore;
  });

  readonly averageTone = computed<UiTone>(() => {
    const score = this.displayedAverage();
    if (score >= 75) return 'green';
    if (score >= 60) return 'blue';
    return 'orange';
  });

  readonly chartPoints = computed(() => {
    const subject = this.selectedSubject();
    return subject ? subject.weeklyTrend : this.academic().overallTrend;
  });

  readonly scoreTableItems = computed<ScoreItem[]>(() => {
    const subject = this.selectedSubject();
    if (subject) {
      return [...subject.topics];
    }

    return this.academic().subjects.map((subj) => ({
      id: subj.id,
      label: subj.name,
      value:
        this.selectedTerm() === 'term-2'
          ? subj.previousTermScore
          : subj.currentScore,
      description: `${subj.teacher} · ${subj.assessmentsCompleted}/${subj.assessmentsTotal} assessments`,
      tone: subj.tone,
      badge: subj.statusLabel,
      route: '/parent/progress',
      queryParams: { subject: subj.id, term: this.selectedTerm() },
    }));
  });

  readonly subjectsOnTrackCount = computed(
    () =>
      this.academic().subjects.filter((subject) => subject.currentScore >= 70)
        .length,
  );

  onSubjectChanged(subjectId: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        subject: subjectId === 'all' ? null : subjectId,
      },
      queryParamsHandling: 'merge',
    });
  }

  onTermChanged(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const term = select.value as AcademicTermId;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        term: term === 'term-3' ? null : term,
      },
      queryParamsHandling: 'merge',
    });
  }

  clearFilters(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
    });
  }
}
