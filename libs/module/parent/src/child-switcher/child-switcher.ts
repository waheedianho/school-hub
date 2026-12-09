import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { ParentContextStore } from '../data/parent-context.store';

@Component({
  selector: 'school-hub-parent-child-switcher',
  standalone: true,
  templateUrl: './child-switcher.html',
  styleUrl: './child-switcher.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentChildSwitcherComponent {
  private readonly parentContext = inject(ParentContextStore);

  readonly children = this.parentContext.children;
  readonly activeChild = this.parentContext.activeChild;
  readonly activeChildId = this.parentContext.activeChildId;
  readonly hasMultipleChildren = this.parentContext.hasMultipleChildren;
  readonly guardianName = computed(() => this.parentContext.profile().name);

  selectChild(childId: string): void {
    this.parentContext.selectChild(childId);
  }
}
