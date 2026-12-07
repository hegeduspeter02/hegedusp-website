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
import { FluidModule } from 'primeng/fluid';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import {
  RACE_TYPE_PALETTE,
  type RaceType,
  type RaceTypeInput,
  raceTypeSchema,
} from '../../shared/race/race-type';
import {
  RaceTypeDuplicateError,
  RaceTypeService,
} from '../../shared/race/race-type.service';
import { ToastService } from '../../shared/toast.service';
import { Language } from '../../utils/enums';
import { FieldRow } from '../shared/field-row';
import { FormDialog } from '../shared/form-dialog';

function emptyRaceTypeInput(type?: RaceType): RaceTypeInput {
  return {
    en: type?.label[Language.English] ?? '',
    hu: type?.label[Language.Hungarian] ?? '',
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
    FluidModule,
    FormDialog,
    FieldRow,
  ],
  templateUrl: './race-type-form.html',
})
export class RaceTypeForm {
  private readonly typeService = inject(RaceTypeService);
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
      const when = () => Boolean(this.type());
      disabled(type.en, {
        when,
      });
      disabled(type.hu, {
        when,
      });
    },
    {
      submission: {
        action: async () => {
          const id = this.type()?.id;
          const saved = await this.toast.run(
            () =>
              id
                ? this.typeService.update(id, this.typeModel().color)
                : this.typeService.create(this.typeModel()),
            {
              success: 'admin.saved',
              error: (error) =>
                error instanceof RaceTypeDuplicateError
                  ? 'admin.duplicateTypeId'
                  : 'common.error',
            },
          );
          if (saved) {
            this.visible.set(false);
          }
        },
      },
    },
  );

  constructor() {
    effect(() => {
      if (this.visible()) {
        this.form().reset(emptyRaceTypeInput(this.type()));
      }
    });
  }
}
