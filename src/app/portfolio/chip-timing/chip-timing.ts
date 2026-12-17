import { Component, computed, inject, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { CardModule } from 'primeng/card';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { DateRangePipe } from '../../shared/race/date-range';
import type { Race } from '../../shared/race/race';
import { RaceService } from '../../shared/race/race.service';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeTag } from '../../shared/race/race-type-tag';

const RACERESULT_LANG_PATTERN =
  /^(https?:\/\/(?:www\.)?raceresult\.hu\/)(?:hu|en)(\/)/i;

@Component({
  selector: 'app-chip-timing',
  imports: [
    TranslocoPipe,
    DateRangePipe,
    FormsModule,
    CardModule,
    SelectButtonModule,
    TableModule,
    RaceTypeTag,
  ],
  templateUrl: './chip-timing.html',
  styleUrl: './chip-timing.css',
})
export class ChipTiming {
  private readonly raceService = inject(RaceService);
  protected readonly raceTypeService = inject(RaceTypeService);
  private readonly transloco = inject(TranslocoService);

  protected readonly years = computed(() =>
    [
      ...new Set(
        this.raceService
          .races()
          .map((race) => race.startDate?.getFullYear())
          .filter((year) => year !== undefined),
      ),
    ].sort((a, b) => b - a),
  );

  protected readonly yearOptions = computed(() =>
    this.years().map((year) => ({
      label: String(year),
      value: year,
    })),
  );

  protected readonly selectedYear = linkedSignal<number[], number | undefined>({
    source: this.years,
    computation: (years, previous) =>
      previous?.value !== undefined && years.includes(previous.value)
        ? previous.value
        : years[0],
  });

  protected readonly filteredRaces = computed(() =>
    this.raceService
      .races()
      .filter((race) => race.startDate?.getFullYear() === this.selectedYear()),
  );

  protected resultLink(race: Race) {
    return race.resultUrl.replace(
      RACERESULT_LANG_PATTERN,
      `$1${this.transloco.activeLang()}$2`,
    );
  }

  protected mapsLink(race: Race) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(race.location)}`;
  }
}
