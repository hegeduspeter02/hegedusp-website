import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ConfirmService } from '../../shared/confirm.service';
import type { Race } from '../../shared/race/race';
import { RaceService } from '../../shared/race/race.service';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { TableCard } from '../shared/table-card';
import { RaceForm } from './race-form';

@Component({
  selector: 'app-race-list',
  imports: [
    TranslocoPipe,
    DatePipe,
    ButtonModule,
    TableModule,
    TableCard,
    RaceForm,
  ],
  templateUrl: './race-list.html',
})
export class RaceList {
  private readonly confirmService = inject(ConfirmService);
  protected readonly raceService = inject(RaceService);
  protected readonly typeById = inject(RaceTypeService).byId;
  protected readonly typeLabels = inject(RaceTypeLabelService);

  protected readonly editing = signal<Race | undefined>(undefined);
  protected readonly formVisible = signal(false);

  protected form(race?: Race) {
    this.editing.set(race);
    this.formVisible.set(true);
  }

  protected confirmDelete(race: Race) {
    this.confirmService.confirm(
      'confirm.delete',
      () => this.raceService.remove(race.id),
      {
        name: race.name,
      },
    );
  }
}
