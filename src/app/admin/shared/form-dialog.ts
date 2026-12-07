import { Component, input, model } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { FormRoot } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FieldErrors } from './field-errors';

@Component({
  selector: 'app-form-dialog',
  imports: [
    TranslocoPipe,
    FormRoot,
    ButtonModule,
    DialogModule,
    FieldErrors,
  ],
  template: `
    <p-dialog
      [(visible)]="visible"
      modal
      [header]="header()"
      styleClass="w-full max-w-md m-4"
    >
      <form [formRoot]="form()" class="flex flex-col gap-4">
        <ng-content />
        <app-field-errors [field]="form()()" />
        <div class="flex justify-end gap-2">
          <button
            pButton
            type="button"
            severity="secondary"
            (click)="visible.set(false)"
          >
            {{ 'common.cancel' | transloco }}
          </button>
          <button pButton type="submit" [disabled]="form()().submitting()">
            {{ 'admin.save' | transloco }}
          </button>
        </div>
      </form>
    </p-dialog>
  `,
})
export class FormDialog<TValue> {
  readonly header = input.required<string>();
  readonly form = input.required<FieldTree<TValue>>();
  readonly visible = model(false);
}
