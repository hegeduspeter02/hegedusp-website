import { inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ConfirmationService } from 'primeng/api';
import { RaceService } from '../../shared/race/race.service';
import type { RaceType } from '../../shared/race/race-type';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { ToastService } from '../../shared/toast.service';
import { RaceList } from './race-list';

describe('RaceList', () => {
  it('updates type labels in the admin race table when language changes', async () => {
    const type = {
      id: 'run',
      color: 'rose',
    };
    await TestBed.configureTestingModule({
      imports: [
        RaceList,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
            hu: {},
          },
          translocoConfig: {
            availableLangs: [
              'en',
              'hu',
            ],
            defaultLang: 'en',
          },
          preloadLangs: true,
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
                date: new Date(),
                location: 'Here',
                type: 'run',
              },
            ]),
          },
        },
        {
          provide: RaceTypeService,
          useValue: {
            byId: signal(
              new Map([
                [
                  'run',
                  type,
                ],
              ]),
            ),
            types: signal([
              type,
            ]),
          },
        },
        {
          provide: RaceTypeLabelService,
          useFactory: () => {
            const transloco = inject(TranslocoService);
            return {
              label: (_type: RaceType) =>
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
