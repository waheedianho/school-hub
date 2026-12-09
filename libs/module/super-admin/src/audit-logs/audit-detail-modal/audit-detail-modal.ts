import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AuditEventStatus,
  AuditLogItem,
} from '../../data/super-admin-audit.models';

@Component({
  selector: 'school-hub-audit-detail-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-detail-modal.html',
  styleUrl: './audit-detail-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditDetailModalComponent {
  readonly log = input<AuditLogItem | null>(null);

  readonly closeModal = output<void>();
  readonly statusUpdated = output<{
    eventId: string;
    status: AuditEventStatus;
  }>();

  copiedJson = false;

  get rawJson(): string {
    const item = this.log();
    if (!item) return '{}';
    return JSON.stringify(item, null, 2);
  }

  onClose(): void {
    this.closeModal.emit();
  }

  onMarkReviewed(): void {
    const item = this.log();
    if (item) {
      this.statusUpdated.emit({ eventId: item.id, status: 'Reviewed' });
    }
  }

  onFlagInvestigation(): void {
    const item = this.log();
    if (item) {
      this.statusUpdated.emit({ eventId: item.id, status: 'Flagged' });
    }
  }

  copyPayload(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(this.rawJson).then(() => {
        this.copiedJson = true;
        setTimeout(() => (this.copiedJson = false), 2000);
      });
    }
  }
}
