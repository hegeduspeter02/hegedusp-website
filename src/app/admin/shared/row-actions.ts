import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { PopoverModule } from 'primeng/popover';

@Component({
  selector: 'app-row-actions',
  imports: [
    DatePipe,
    TranslocoPipe,
    ButtonModule,
    PopoverModule,
  ],
  template: `
    <div class="whitespace-nowrap">
      @if (hasAudit()) {
        <button
          pButton
          type="button"
          severity="secondary"
          text
          iconOnly
          (click)="auditPopover.toggle($event)"
          [attr.aria-label]="'admin.info' | transloco"
        >
          <i class="pi pi-info-circle"></i>
        </button>
        <p-popover #auditPopover styleClass="app-dark">
          <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt class="text-zinc-400">{{ 'admin.createdAt' | transloco }}</dt>
            <dd>{{ createdAt() | date: 'medium' }}</dd>
            <dt class="text-zinc-400">{{ 'admin.updatedAt' | transloco }}</dt>
            <dd>{{ updatedAt() | date: 'medium' }}</dd>
          </dl>
        </p-popover>
      }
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
    </div>
  `,
})
export class RowActions {
  protected readonly hasAudit = computed(() =>
    Boolean(this.createdAt() || this.updatedAt()),
  );

  readonly createdAt = input<Date>();
  readonly updatedAt = input<Date>();
  readonly edit = output<void>();
  readonly remove = output<void>();
}
