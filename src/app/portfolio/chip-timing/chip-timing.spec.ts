import { inject, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService } from '@jsverse/transloco';
import { Tag } from 'primeng/tag';
import { translocoTesting } from '../../../testing/transloco';
import { RaceService } from '../../shared/race/race.service';
import { RACE_TYPE_PALETTE, type RaceType } from '../../shared/race/race-type';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { ChipTiming } from './chip-timing';

const { rose } = RACE_TYPE_PALETTE;

describe('ChipTiming', () => {
  let component: ChipTiming;
  let fixture: ComponentFixture<ChipTiming>;
  let types: WritableSignal<Map<string, RaceType>>;

  beforeEach(async () => {
    types = signal(
      new Map([
        [
          'run',
          {
            id: 'run',
            color: 'rose',
            label: {
              en: 'Running',
              hu: 'Futás',
            },
          },
        ],
      ]),
    );
    await TestBed.configureTestingModule({
      imports: [
        ChipTiming,
        translocoTesting({
          en: {},
          hu: {},
        }),
      ],
      providers: [
        {
          provide: RaceTypeService,
          useFactory: () => {
            const transloco = inject(TranslocoService);
            return {
              byId: types,
              label: () =>
                transloco.activeLang() === 'hu' ? 'Futás' : 'Running',
            };
          },
        },
        {
          provide: RaceService,
          useValue: {
            races: signal([
              {
                id: '2',
                name: 'B',
                startDate: new Date(2025, 4, 1),
                endDate: new Date(2025, 4, 2),
                location: 'Y',
                types: [
                  'run',
                ],
                resultUrl: 'https://www.raceresult.hu/hu/event/show/2',
              },
              {
                id: '1',
                name: 'A',
                startDate: new Date(2026, 4, 1),
                endDate: new Date(2026, 4, 2),
                location: 'X',
                types: [
                  'run',
                ],
                resultUrl: 'https://www.raceresult.hu/hu/event/show/1',
              },
            ]),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ChipTiming);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sorts years descending and selects the newest year by default', () => {
    expect(
      fixture.nativeElement.querySelector('tbody tr')?.textContent,
    ).toContain('A');
  });

  it('renders the Firestore race type label and Aura tag tokens', async () => {
    await fixture.whenStable();
    const tagDebug = fixture.debugElement.query(By.directive(Tag));
    const badge = tagDebug.nativeElement as HTMLElement;
    expect(badge.textContent?.trim()).toBe('Running');
    expect(badge.classList.contains('p-tag')).toBe(true);
    expect(badge.classList.contains('border')).toBe(true);
    expect(badge.style.borderColor).toBe(
      'color-mix(in srgb, rgb(244, 63, 94) 40%, transparent 60%)',
    );
    expect((tagDebug.componentInstance as Tag).dt()).toEqual({
      primary: {
        background: `color-mix(in srgb, ${rose[500]} 20%, transparent 80%)`,
        color: rose[300],
      },
    });
  });

  it('updates the displayed type when the language changes', async () => {
    TestBed.inject(TranslocoService).setActiveLang('hu');
    await fixture.whenStable();
    expect(
      fixture.nativeElement
        .querySelector('app-race-type-tag p-tag')
        ?.textContent?.trim(),
    ).toBe('Futás');
  });

  it('shows the race type ID when the type is missing', async () => {
    types.set(new Map());
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('app-race-type-tag')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('tbody tr')?.textContent,
    ).toContain('run');
  });
});
