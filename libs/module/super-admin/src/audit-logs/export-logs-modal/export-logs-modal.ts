import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExportAuditOptions } from '../../data/super-admin-audit.models';

@Component({
  selector: 'school-hub-export-logs-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './export-logs-modal.html',
  styleUrl: './export-logs-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExportLogsModalComponent {
  readonly isOpen = input<boolean>(false);

  readonly closeModal = output<void>();
  readonly exportExecuted = output<ExportAuditOptions>();

  selectedFormat: 'csv' | 'json' | 'pdf' = 'csv';
  dateRange = 'May 1 – May 31, 2025';
  includeRawPayload = true;
  filterByCurrentView = true;

  onClose(): void {
    this.closeModal.emit();
  }

  onExport(): void {
    this.exportExecuted.emit({
      format: this.selectedFormat,
      dateRange: this.dateRange,
      includeRawPayload: this.includeRawPayload,
      filterByCurrentView: this.filterByCurrentView,
    });
    this.onClose();
  }
}
