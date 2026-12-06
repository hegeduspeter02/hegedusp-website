import {
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { apply, disabled, FormField, form } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import {
  RACE_TYPE_PALETTE,
  type RaceType,
  type RaceTypeInput,
  raceTypeSchema,
} from '../../shared/race/race-type';
import {
  RaceTypeIdError,
  RaceTypeService,
} from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { ToastService } from '../../shared/toast.service';
import { Language } from '../../utils/enums';
import { FieldErrors } from '../shared/field-errors';
import { FormDialog } from '../shared/form-dialog';

function emptyRaceTypeInput(
  type?: RaceType,
  labels?: RaceTypeLabelService,
): RaceTypeInput {
  return {
    en: type && labels ? labels.labelFor(type.id, Language.English) : '',
    hu: type && labels ? labels.labelFor(type.id, Language.Hungarian) : '',
    color: type?.color ?? '',
  };
}

@Component({
  selector: 'app-race-type-form',
  imports: [
    TranslocoPipe,
    FormField,
    InputTextModule,
    SelectModule,
    FormDialog,
    FieldErrors,
  ],
  templateUrl: './race-type-form.html',
})
export class RaceTypeForm {
  private readonly typeService = inject(RaceTypeService);
  private readonly typeLabels = inject(RaceTypeLabelService);
  private readonly toast = inject(ToastService);

  readonly type = input<RaceType>();
  readonly visible = model(false);

  protected readonly colors = computed(() => {
    const used = new Set(
      this.typeService
        .types()
        .filter(({ id }) => id !== this.type()?.id)
        .map(({ color }) => color),
    );
    return Object.keys(RACE_TYPE_PALETTE).filter((color) => !used.has(color));
  });

  private readonly typeModel = signal<RaceTypeInput>(emptyRaceTypeInput());

  protected readonly form = form(
    this.typeModel,
    (type) => {
      apply(type, raceTypeSchema);
      disabled(type.en, () => Boolean(this.type()));
      disabled(type.hu, () => Boolean(this.type()));
    },
    {
      submission: {
        action: async () => {
          try {
            const id = this.type()?.id;
            await (id
              ? this.typeService.update(id, {
                  color: this.typeModel().color,
                })
              : this.typeService.create(this.typeModel()));
            this.toast.success('admin.saved');
            this.visible.set(false);
          } catch (error) {
            console.error('Failed to save race type', error);
            this.toast.error(
              error instanceof RaceTypeIdError
                ? error.reason === 'invalid'
                  ? 'admin.invalidTypeId'
                  : 'admin.duplicateTypeId'
                : 'admin.error',
            );
          }
        },
      },
    },
  );

  constructor() {
    effect(() => {
      if (this.visible()) {
        this.form().reset(emptyRaceTypeInput(this.type(), this.typeLabels));
      }
    });
  }
}
