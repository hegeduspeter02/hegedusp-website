import { inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ConfirmationService } from 'primeng/api';
import { Tag } from 'primeng/tag';
import { RaceService } from '../../shared/race/race.service';
import { RACE_TYPE_PALETTE } from '../../shared/race/race-type';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { ToastService } from '../../shared/toast.service';
import { RaceTypeList } from './race-type-list';

describe('RaceTypeList', () => {
  it('renders the color as a PrimeNG tag and localizes labels', async () => {
    await TestBed.configureTestingModule({
      imports: [
        RaceTypeList,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
            hu: {
              confirm: {
                delete: 'Delete {{name}}?',
              },
            },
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
            hasRacesOfType: vi.fn().mockResolvedValue(false),
          },
        },
        {
          provide: RaceTypeService,
          useValue: {
            types: signal([
              {
                id: 'run',
                color: 'rose',
              },
            ]),
          },
        },
        {
          provide: RaceTypeLabelService,
          useFactory: () => {
            const transloco = inject(TranslocoService);
            return {
              label: () =>
                transloco.activeLang() === 'hu' ? 'Futás' : 'Running',
              labelFor: () => '',
            };
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(RaceTypeList);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('p-card h2')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('p-card p-table')).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('p-card .p-card-title button'),
    ).toBeTruthy();
    const tagDebug = fixture.debugElement.query(By.directive(Tag));
    const badge = tagDebug.nativeElement as HTMLElement;
    expect(badge.textContent?.trim()).toBe('rose');
    expect(badge.classList.contains('p-tag')).toBe(true);
    expect(badge.classList.contains('border')).toBe(true);
    expect(badge.style.borderColor).toBe(
      'color-mix(in srgb, rgb(244, 63, 94) 40%, transparent 60%)',
    );
    expect((tagDebug.componentInstance as Tag).dt()).toEqual({
      primary: {
        background: `color-mix(in srgb, ${RACE_TYPE_PALETTE['rose'][500]} 20%, transparent 80%)`,
        color: RACE_TYPE_PALETTE['rose'][300],
      },
    });

    TestBed.inject(TranslocoService).setActiveLang('hu');
    await fixture.whenStable();
    const row: HTMLTableRowElement | null =
      fixture.nativeElement.querySelector('tbody tr');
    expect(row?.cells[0].textContent?.trim()).toBe('Futás');
    const confirmation = vi.spyOn(
      TestBed.inject(ConfirmationService),
      'confirm',
    );
    const deleteButton = row?.querySelectorAll('button')[1];
    deleteButton?.click();
    await vi.waitFor(() => expect(confirmation).toHaveBeenCalled());
    expect(confirmation).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Futás'),
      }),
    );
  });

  it('blocks deleting a race type that is used by races', async () => {
    const error = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        RaceTypeList,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
          },
          translocoConfig: {
            availableLangs: [
              'en',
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
          useValue: {
            error,
          },
        },
        {
          provide: RaceService,
          useValue: {
            hasRacesOfType: vi.fn().mockResolvedValue(true),
          },
        },
        {
          provide: RaceTypeService,
          useValue: {
            types: signal([
              {
                id: 'run',
                color: 'rose',
              },
            ]),
          },
        },
        {
          provide: RaceTypeLabelService,
          useValue: {
            label: () => 'Running',
            labelFor: () => '',
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(RaceTypeList);
    await fixture.whenStable();
    const confirmation = vi.spyOn(
      TestBed.inject(ConfirmationService),
      'confirm',
    );
    fixture.nativeElement
      .querySelector('tbody tr')
      ?.querySelectorAll('button')[1]
      ?.click();
    await vi.waitFor(() =>
      expect(error).toHaveBeenCalledWith('admin.typeInUse'),
    );
    expect(confirmation).not.toHaveBeenCalled();
    expect(TestBed.inject(RaceService).hasRacesOfType).toHaveBeenCalledWith(
      'run',
    );
  });
});
