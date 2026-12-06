import {
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { type Race, type RaceInput, raceSchema } from '../../shared/race/race';
import { RaceService } from '../../shared/race/race.service';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { ToastService } from '../../shared/toast.service';
import { FieldErrors } from '../shared/field-errors';
import { FormDialog } from '../shared/form-dialog';

const DEFAULT_RESULT_URL = 'https://www.raceresult.hu/hu/event/show/';

function emptyRaceInput(race?: Race): RaceInput {
  return {
    name: race?.name ?? '',
    date: race?.date ?? new Date(),
    location: race?.location ?? '',
    type: race?.type ?? '',
    resultUrl: race?.resultUrl ?? DEFAULT_RESULT_URL,
  };
}

@Component({
  selector: 'app-race-form',
  imports: [
    TranslocoPipe,
    FormField,
    DatePickerModule,
    InputTextModule,
    SelectModule,
    FormDialog,
    FieldErrors,
  ],
  templateUrl: './race-form.html',
})
export class RaceForm {
  private readonly raceService = inject(RaceService);
  private readonly toast = inject(ToastService);
  private readonly types = inject(RaceTypeService).types;
  private readonly typeLabels = inject(RaceTypeLabelService);

  protected readonly typeOptions = computed(() =>
    this.types()
      .map((type) => ({
        id: type.id,
        label: this.typeLabels.label(type),
      }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  );

  readonly race = input<Race>();
  readonly visible = model(false);

  private readonly raceModel = signal<RaceInput>(emptyRaceInput());

  protected readonly form = form(this.raceModel, raceSchema, {
    submission: {
      action: async () => {
        try {
          const id = this.race()?.id;
          await (id
            ? this.raceService.update(id, this.raceModel())
            : this.raceService.create(this.raceModel()));
          this.toast.success('admin.saved');
          this.visible.set(false);
        } catch (error) {
          console.error('Failed to save race', error);
          this.toast.error('admin.error');
        }
      },
    },
  });

  constructor() {
    effect(() => {
      if (this.visible()) {
        this.form().reset(emptyRaceInput(this.race()));
      }
    });
  }
}
