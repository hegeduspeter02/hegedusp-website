import { Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-table-card',
  imports: [
    ButtonModule,
    CardModule,
  ],
  template: `
    <p-card class="border border-white/15">
      <ng-template #title>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl font-semibold">{{ heading() }}</h2>
          <button pButton type="button" (click)="add.emit()">
            <i class="pi pi-plus"></i>
            {{ addLabel() }}
          </button>
        </div>
      </ng-template>
      <ng-content />
    </p-card>
  `,
})
export class TableCard {
  readonly heading = input.required<string>();
  readonly addLabel = input.required<string>();
  readonly add = output<void>();
}
