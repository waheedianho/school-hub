import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  DashboardCardComponent,
  StatusBadgeComponent,
  SummaryStatComponent,
  downloadTextFile,
} from '@school-hub/ui-elements';
import { map } from 'rxjs';
import { PARENT_REPORT_CARDS } from '../data/parent-academic.data';
import { ParentReportCard } from '../data/parent-academic.models';
import { ParentContextStore } from '../data/parent-context.store';

export const PARENT_REPORT_ACK_STORAGE_KEY = 'school-hub:parent-report-ack:v1';

function readAcknowledgedReports(raw: string | null): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const valid: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string') {
        valid[key] = value;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

@Component({
  selector: 'school-hub-parent-reports',
  standalone: true,
  imports: [
    RouterLink,
    DashboardCardComponent,
    SummaryStatComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './parent-reports.html',
  styleUrl: './parent-reports.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentReportsComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly parentContext = inject(ParentContextStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly acknowledgedMap = signal<Record<string, string>>(
    this.restoreAcknowledgments(),
  );
  readonly actionNotice = signal<string | null>(null);

  private readonly reportParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('reportId'))),
    { initialValue: null },
  );

  readonly activeChild = this.parentContext.activeChild;
  readonly guardianName = computed(() => this.parentContext.profile().name);
  readonly schoolName = computed(() => this.parentContext.profile().schoolName);

  readonly childReports = computed<ParentReportCard[]>(() => {
    const childId = this.activeChild()?.id ?? 'lrn-002';
    return PARENT_REPORT_CARDS.filter((rep) => rep.childId === childId);
  });

  readonly selectedReport = computed<ParentReportCard | null>(() => {
    const reports = this.childReports();
    const requestedId = this.reportParam();
    if (requestedId) {
      const matched = reports.find((rep) => rep.id === requestedId);
      if (matched) return matched;
    }
    return (
      reports.find((rep) => rep.status === 'Approved') ?? reports[0] ?? null
    );
  });

  readonly acknowledgedAt = computed(() => {
    const report = this.selectedReport();
    if (!report) return null;
    return this.acknowledgedMap()[report.id] ?? null;
  });

  selectReport(reportId: string): void {
    this.actionNotice.set(null);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { reportId },
      queryParamsHandling: 'merge',
    });
  }

  acknowledgeReport(): void {
    const report = this.selectedReport();
    if (!report || report.status !== 'Approved') return;

    const dateLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const next = {
      ...this.acknowledgedMap(),
      [report.id]: dateLabel,
    };
    this.acknowledgedMap.set(next);
    this.persistAcknowledgments(next);
    this.actionNotice.set(
      `Receipt acknowledged on this device (${dateLabel}) for ${report.term}.`,
    );
  }

  downloadSummary(): void {
    const report = this.selectedReport();
    const child = this.activeChild();
    if (!report || !child || !isPlatformBrowser(this.platformId)) return;

    const lines = [
      `${this.schoolName()} — Terminal Report Summary`,
      `Student: ${child.name} (${child.admissionNo})`,
      `Class: ${child.className} | Session: ${report.session} | Term: ${report.term}`,
      `Status: ${report.status} (${report.publishedDate})`,
      `Overall Average: ${report.overallScore}% | Grade: ${report.overallGrade} | Class Position: ${report.rankLabel} | Attendance: ${report.attendanceRate}%`,
      '',
      'Subject Breakdown:',
      ...report.subjects.map(
        (sub) =>
          `- ${sub.subject}: CA ${sub.caScore}/40, Exam ${sub.examScore}/60, Total ${sub.totalScore}% (${sub.grade}) — ${sub.remark}`,
      ),
      '',
      `Class Teacher's Remark: ${report.classTeacherRemark}`,
      `Principal's Endorsement: ${report.principalRemark}`,
    ];

    const safeName = `${child.firstName}-${report.term}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const downloaded = downloadTextFile(
      this.document,
      `${safeName}-report-card.txt`,
      lines.join('\n'),
    );
    if (downloaded) {
      this.actionNotice.set(`Downloaded ${safeName}-report-card.txt summary.`);
    }
  }

  printReport(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.document.defaultView?.print();
  }

  private restoreAcknowledgments(): Record<string, string> {
    if (!isPlatformBrowser(this.platformId)) return {};
    try {
      return readAcknowledgedReports(
        window.localStorage.getItem(PARENT_REPORT_ACK_STORAGE_KEY),
      );
    } catch {
      return {};
    }
  }

  private persistAcknowledgments(map: Record<string, string>): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      window.localStorage.setItem(
        PARENT_REPORT_ACK_STORAGE_KEY,
        JSON.stringify(map),
      );
    } catch {
      // Ignore storage quota / private mode failures safely.
    }
  }
}
