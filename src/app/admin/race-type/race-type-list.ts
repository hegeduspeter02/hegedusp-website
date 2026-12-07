import { Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TableModule } from 'primeng/table';
import { ConfirmService } from '../../shared/confirm.service';
import { RaceService } from '../../shared/race/race.service';
import type { RaceType } from '../../shared/race/race-type';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeTag } from '../../shared/race/race-type-tag';
import { ToastService } from '../../shared/toast.service';
import { RowActions } from '../shared/row-actions';
import { TableCard } from '../shared/table-card';
import { RaceTypeForm } from './race-type-form';

@Component({
  selector: 'app-race-type-list',
  imports: [
    TranslocoPipe,
    TableModule,
    RaceTypeTag,
    TableCard,
    RowActions,
    RaceTypeForm,
  ],
  templateUrl: './race-type-list.html',
})
export class RaceTypeList {
  private readonly confirmService = inject(ConfirmService);
  private readonly raceService = inject(RaceService);
  private readonly toastService = inject(ToastService);
  protected readonly typeService = inject(RaceTypeService);

  protected readonly sortedTypes = computed(() =>
    [
      ...this.typeService.types(),
    ].sort((a, b) =>
      this.typeService.label(a).localeCompare(this.typeService.label(b)),
    ),
  );

  protected readonly editing = signal<RaceType | undefined>(undefined);
  protected readonly formVisible = signal(false);

  protected form(type?: RaceType) {
    this.editing.set(type);
    this.formVisible.set(true);
  }

  protected async confirmDelete(type: RaceType) {
    try {
      if (await this.raceService.hasRacesOfType(type.id)) {
        this.toastService.error('admin.typeInUse');
        return;
      }
    } catch {
      this.toastService.error('common.error');
      return;
    }
    this.confirmService.confirm(
      'confirm.delete',
      () => this.typeService.remove(type.id),
      {
        name: this.typeService.label(type),
      },
    );
  }
}
