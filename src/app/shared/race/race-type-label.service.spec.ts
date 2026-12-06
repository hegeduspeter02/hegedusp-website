import { TestBed } from '@angular/core/testing';
import * as angularFirestore from '@angular/fire/firestore';
import { Firestore } from '@angular/fire/firestore';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, throwError } from 'rxjs';
import { Language } from '../../utils/enums';
import { RaceTypeLabelService } from './race-type-label.service';

const collectionReference = vi.hoisted(() => ({}));

vi.mock('@angular/fire/firestore', () => ({
  Firestore: class Firestore {},
  collection: vi.fn(() => collectionReference),
  collectionData: vi.fn(),
}));

describe('RaceTypeLabelService', () => {
  it('uses the active language from Firestore translations and falls back cleanly', async () => {
    const docs$ = new BehaviorSubject([
      {
        id: 'en',
        raceTypes: {
          running: 'Running',
        },
      },
      {
        id: 'hu',
        raceTypes: {
          running: 'Futás',
          empty: '',
        },
      },
    ]);
    vi.mocked(angularFirestore.collectionData).mockReturnValue(docs$);

    await TestBed.configureTestingModule({
      imports: [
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
          provide: Firestore,
          useValue: {},
        },
      ],
    }).compileComponents();

    const labels = TestBed.inject(RaceTypeLabelService);
    const transloco = TestBed.inject(TranslocoService);
    const type = {
      id: 'running',
      color: 'rose',
    };

    expect(labels.label(type)).toBe('Running');
    expect(labels.labelFor('running', Language.English)).toBe('Running');
    expect(labels.labelFor('running', Language.Hungarian)).toBe('Futás');
    expect(labels.labelFor('unknown', Language.English)).toBe('');

    transloco.setActiveLang('hu');
    expect(labels.label(type)).toBe('Futás');
    expect(
      labels.label({
        id: 'unknown',
        color: 'rose',
      }),
    ).toBe('unknown');
    expect(
      labels.label({
        id: 'empty',
        color: 'rose',
      }),
    ).toBe('empty');

    docs$.next([
      {
        id: 'en',
        raceTypes: {
          running: 'Run',
        },
      },
      {
        id: 'hu',
        raceTypes: {
          running: 'Futás (frissítve)',
        },
      },
    ]);
    expect(labels.label(type)).toBe('Futás (frissítve)');

    transloco.setActiveLang('en');
    expect(labels.label(type)).toBe('Run');
  });

  it('falls back to the ID when loading translations fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(angularFirestore.collectionData).mockReturnValue(
      throwError(() => new Error('network')),
    );

    await TestBed.configureTestingModule({
      imports: [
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
        }),
      ],
      providers: [
        {
          provide: Firestore,
          useValue: {},
        },
      ],
    }).compileComponents();

    const labels = TestBed.inject(RaceTypeLabelService);
    expect(
      labels.label({
        id: 'running',
        color: 'rose',
      }),
    ).toBe('running');
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});
