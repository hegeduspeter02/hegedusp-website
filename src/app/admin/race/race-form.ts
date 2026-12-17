import {
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { TranslocoPipe } from '@jsverse/transloco';
import { DatePickerModule } from 'primeng/datepicker';
import { FluidModule } from 'primeng/fluid';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { type Race, type RaceInput, raceSchema } from '../../shared/race/race';
import { RaceService } from '../../shared/race/race.service';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { ToastService } from '../../shared/toast.service';
import { FieldRow } from '../shared/field-row';
import { FormDialog } from '../shared/form-dialog';

const DEFAULT_RESULT_URL = 'https://www.raceresult.hu/hu/event/show/';

function emptyRaceInput(race?: Race): RaceInput {
  return {
    name: race?.name ?? '',
    startDate: race?.startDate ?? null,
    endDate: race?.endDate ?? null,
    location: race?.location ?? '',
    types: race?.types ?? [],
    resultUrl: race?.resultUrl ?? DEFAULT_RESULT_URL,
  };
}

@Component({
  selector: 'app-race-form',
  imports: [
    TranslocoPipe,
    FormField,
    FormsModule,
    DatePickerModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    SelectModule,
    FluidModule,
    FormDialog,
    FieldRow,
  ],
  templateUrl: './race-form.html',
})
export class RaceForm {
  private readonly raceService = inject(RaceService);
  private readonly toast = inject(ToastService);
  private readonly typeService = inject(RaceTypeService);

  protected readonly typeOptions = computed(() =>
    this.typeService
      .types()
      .map((type) => ({
        value: type.id,
        label: this.typeService.label(type),
      }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  );

  readonly race = input<Race>();
  readonly visible = model(false);

  private readonly raceModel = signal<RaceInput>(emptyRaceInput());
  protected readonly dateRange = signal<(Date | null)[]>([]);

  protected onDateRange(
    range: [
      Date,
      Date | null,
    ],
  ) {
    this.dateRange.set(range);
    const [start, end] = range;
    this.form.startDate().value.set(start);
    this.form.endDate().value.set(end ?? start);
  }

  protected readonly form = form(this.raceModel, raceSchema, {
    submission: {
      action: async () => {
        const id = this.race()?.id;
        const saved = await this.toast.run(
          () =>
            id
              ? this.raceService.update(id, this.raceModel())
              : this.raceService.create(this.raceModel()),
          {
            success: 'admin.saved',
          },
        );
        if (saved) {
          this.visible.set(false);
        }
      },
    },
  });

  constructor() {
    effect(() => {
      if (this.visible()) {
        const input = emptyRaceInput(this.race());
        this.form().reset(input);
        this.dateRange.set(
          [
            input.startDate,
            input.endDate,
          ].filter((date) => date !== null),
        );
      }
    });
  }
}
