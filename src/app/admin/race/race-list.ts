import { Component, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TableModule } from 'primeng/table';
import { ConfirmService } from '../../shared/confirm.service';
import { DateRangePipe } from '../../shared/race/date-range';
import type { Race } from '../../shared/race/race';
import { RaceService } from '../../shared/race/race.service';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RowActions } from '../shared/row-actions';
import { TableCard } from '../shared/table-card';
import { RaceForm } from './race-form';

@Component({
  selector: 'app-race-list',
  imports: [
    TranslocoPipe,
    DateRangePipe,
    TableModule,
    TableCard,
    RowActions,
    RaceForm,
  ],
  templateUrl: './race-list.html',
})
export class RaceList {
  private readonly confirmService = inject(ConfirmService);
  protected readonly raceService = inject(RaceService);
  protected readonly typeService = inject(RaceTypeService);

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
