import { Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ConfirmService } from '../../shared/confirm.service';
import { RaceService } from '../../shared/race/race.service';
import type { RaceType } from '../../shared/race/race-type';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { RaceTypeTag } from '../../shared/race/race-type-tag';
import { ToastService } from '../../shared/toast.service';
import { TableCard } from '../shared/table-card';
import { RaceTypeForm } from './race-type-form';

@Component({
  selector: 'app-race-type-list',
  imports: [
    TranslocoPipe,
    ButtonModule,
    TableModule,
    RaceTypeTag,
    TableCard,
    RaceTypeForm,
  ],
  templateUrl: './race-type-list.html',
})
export class RaceTypeList {
  private readonly confirmService = inject(ConfirmService);
  private readonly raceService = inject(RaceService);
  private readonly toastService = inject(ToastService);
  protected readonly typeService = inject(RaceTypeService);
  protected readonly typeLabels = inject(RaceTypeLabelService);

  protected readonly sortedTypes = computed(() =>
    [
      ...this.typeService.types(),
    ].sort((a, b) =>
      this.typeLabels.label(a).localeCompare(this.typeLabels.label(b)),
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
      this.toastService.error('confirm.error');
      return;
    }
    this.confirmService.confirm(
      'confirm.delete',
      () => this.typeService.remove(type.id),
      {
        name: this.typeLabels.label(type),
      },
    );
  }
}
