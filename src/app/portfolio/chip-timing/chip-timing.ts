import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { CardModule } from 'primeng/card';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import type { Race } from '../../shared/race/race';
import { RaceService } from '../../shared/race/race.service';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { RaceTypeTag } from '../../shared/race/race-type-tag';

const HTTP_URL_PATTERN = /^https?:\/\/\S+$/;
const RACERESULT_LANG_PATTERN =
  /^(https?:\/\/(?:www\.)?raceresult\.hu\/)(?:hu|en)(\/)/i;

@Component({
  selector: 'app-chip-timing',
  imports: [
    TranslocoPipe,
    DatePipe,
    FormsModule,
    CardModule,
    SelectButtonModule,
    TableModule,
    RaceTypeTag,
  ],
  templateUrl: './chip-timing.html',
})
export class ChipTiming {
  private readonly raceService = inject(RaceService);
  protected readonly raceTypeService = inject(RaceTypeService);
  protected readonly typeLabels = inject(RaceTypeLabelService);
  private readonly transloco = inject(TranslocoService);

  protected readonly years = computed(() =>
    [
      ...new Set(
        this.raceService.races().map((race) => race.date.getFullYear()),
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
      .filter((race) => race.date.getFullYear() === this.selectedYear()),
  );

  protected resultLink(race: Race): string | undefined {
    const url = race.resultUrl;
    if (!url || !HTTP_URL_PATTERN.test(url)) {
      return undefined;
    }
    const lang = this.transloco.activeLang() === 'hu' ? 'hu' : 'en';
    return url.replace(RACERESULT_LANG_PATTERN, `$1${lang}$2`);
  }
}
