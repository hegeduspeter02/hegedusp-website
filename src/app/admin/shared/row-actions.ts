import { Component, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-row-actions',
  imports: [
    TranslocoPipe,
    ButtonModule,
  ],
  template: `
    <button
      pButton
      type="button"
      text
      iconOnly
      (click)="edit.emit()"
      [attr.aria-label]="'admin.edit' | transloco"
    >
      <i class="pi pi-pencil"></i>
    </button>
    <button
      pButton
      type="button"
      severity="danger"
      text
      iconOnly
      (click)="remove.emit()"
      [attr.aria-label]="'admin.delete' | transloco"
    >
      <i class="pi pi-trash"></i>
    </button>
  `,
})
export class RowActions {
  readonly edit = output<void>();
  readonly remove = output<void>();
}
