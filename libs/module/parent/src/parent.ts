import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { PagePlaceholderComponent } from '@school-hub/ui-elements';
import { ParentPage } from './parent-pages.config';

@Component({
  selector: 'school-hub-parent',
  imports: [PagePlaceholderComponent],
  templateUrl: './parent.html',
  styleUrl: './parent.scss',
})
export class Parent {
  private readonly route = inject(ActivatedRoute);

  protected readonly page = toSignal(
    this.route.data.pipe(map((data) => data['page'] as ParentPage)),
    { requireSync: true },
  );
}
