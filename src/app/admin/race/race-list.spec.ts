import { inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { ConfirmationService } from 'primeng/api';
import { translocoTesting } from '../../../testing/transloco';
import { RaceService } from '../../shared/race/race.service';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { ToastService } from '../../shared/toast.service';
import { RaceList } from './race-list';

describe('RaceList', () => {
  it('updates type labels in the admin race table when language changes', async () => {
    await TestBed.configureTestingModule({
      imports: [
        RaceList,
        translocoTesting({
          en: {},
          hu: {},
        }),
      ],
      providers: [
        ConfirmationService,
        {
          provide: ToastService,
          useValue: {},
        },
        {
          provide: RaceService,
          useValue: {
            races: signal([
              {
                id: '1',
                name: 'Race',
                startDate: new Date(),
                endDate: new Date(),
                location: 'Here',
                types: [
                  'run',
                ],
              },
            ]),
          },
        },
        {
          provide: RaceTypeService,
          useFactory: () => {
            const transloco = inject(TranslocoService);
            return {
              types: signal([]),
              labelOf: () =>
                transloco.activeLang() === 'hu' ? 'Futás' : 'Running',
            };
          },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(RaceList);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('p-card h2')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('p-card p-table')).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('p-card .p-card-title button'),
    ).toBeTruthy();
    const row: HTMLTableRowElement =
      fixture.nativeElement.querySelector('tbody tr');
    expect(row.cells[3].textContent?.trim()).toBe('Running');
    TestBed.inject(TranslocoService).setActiveLang('hu');
    await fixture.whenStable();
    expect(row.cells[3].textContent?.trim()).toBe('Futás');
  });
});
