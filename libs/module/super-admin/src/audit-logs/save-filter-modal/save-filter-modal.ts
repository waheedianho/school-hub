import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'school-hub-save-filter-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './save-filter-modal.html',
  styleUrl: './save-filter-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaveFilterModalComponent {
  readonly isOpen = input<boolean>(false);
  readonly currentFilters = input<Record<string, string>>({});

  readonly closeModal = output<void>();
  readonly filterSaved = output<string>();

  filterPresetName = 'High Risk Security Events';
  isDefaultView = false;

  onClose(): void {
    this.closeModal.emit();
  }

  onSave(): void {
    if (this.filterPresetName.trim()) {
      this.filterSaved.emit(this.filterPresetName.trim());
      this.onClose();
    }
  }
}
