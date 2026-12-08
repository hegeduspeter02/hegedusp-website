import { Component, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { FieldErrors } from './field-errors';

@Component({
  selector: 'app-field-row',
  imports: [
    TranslocoPipe,
    FieldErrors,
  ],
  template: `
    <div class="flex flex-col gap-1">
      <label [for]="inputId()">{{ label() | transloco }}</label>
      <ng-content />
      <app-field-errors [field]="field()()" />
    </div>
  `,
})
export class FieldRow {
  readonly label = input.required<string>();
  readonly inputId = input.required<string>();
  readonly field = input.required<FieldTree<unknown>>();
}
