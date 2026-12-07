import { Component, input } from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-field-errors',
  imports: [
    TranslocoPipe,
    MessageModule,
  ],
  template: `
    @if (field().touched()) {
      @for (error of field().errors(); track error.kind) {
        <p-message severity="error" size="small" variant="simple">
          {{ (error.message ?? '') | transloco }}
        </p-message>
      }
    }
  `,
})
export class FieldErrors {
  readonly field = input.required<{
    touched(): boolean;
    errors(): readonly ValidationError[];
  }>();
}
