import { inject, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { Tag } from 'primeng/tag';
import { RaceService } from '../../shared/race/race.service';
import { RACE_TYPE_PALETTE, type RaceType } from '../../shared/race/race-type';
import { RaceTypeService } from '../../shared/race/race-type.service';
import { RaceTypeLabelService } from '../../shared/race/race-type-label.service';
import { ChipTiming } from './chip-timing';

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
          },
        ],
      ]),
    );
    await TestBed.configureTestingModule({
      imports: [
        ChipTiming,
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
        }),
      ],
      providers: [
        {
          provide: RaceTypeService,
          useValue: {
            byId: types,
          },
        },
        {
          provide: RaceTypeLabelService,
          useFactory: () => {
            const transloco = inject(TranslocoService);
            return {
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
                date: new Date(2025, 4, 1),
                location: 'Y',
                type: 'run',
                resultUrl: 'https://www.raceresult.hu/hu/event/show/2',
              },
              {
                id: '1',
                name: 'A',
                date: new Date(2026, 4, 1),
                location: 'X',
                type: 'run',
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
        background: `color-mix(in srgb, ${RACE_TYPE_PALETTE['rose'][500]} 20%, transparent 80%)`,
        color: RACE_TYPE_PALETTE['rose'][300],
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
