import { TestBed } from '@angular/core/testing';
import * as angularFirestore from '@angular/fire/firestore';
import { Firestore } from '@angular/fire/firestore';
import { provideTransloco } from '@jsverse/transloco';
import { of } from 'rxjs';
import { RaceTypeDuplicateError, RaceTypeService } from './race-type.service';

const raceTypesCollection = vi.hoisted(() => ({
  path: 'raceTypes',
}));

vi.mock('@angular/fire/firestore', () => ({
  Firestore: class Firestore {},
  collection: vi.fn(() => raceTypesCollection),
  collectionData: vi.fn(),
  deleteDoc: vi.fn(),
  doc: vi.fn((col, id) => ({
    col,
    id,
  })),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
}));

describe('RaceTypeService', () => {
  let service: RaceTypeService;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(angularFirestore.collectionData).mockReturnValue(
      of([
        {
          id: 'run',
          color: 'emerald',
          label: {
            en: 'Run',
            hu: 'Futás',
          },
        },
        {
          id: 'swim',
          color: 'sky',
          label: {
            en: '',
            hu: 'Úszás',
          },
        },
      ]),
    );
    vi.mocked(angularFirestore.getDoc).mockResolvedValue({
      exists: () => false,
    } as never);
    TestBed.configureTestingModule({
      providers: [
        provideTransloco({
          config: {
            availableLangs: [
              'en',
              'hu',
            ],
            defaultLang: 'en',
          },
        }),
        {
          provide: Firestore,
          useValue: {},
        },
      ],
    });
    service = TestBed.inject(RaceTypeService);
  });

  it('exposes types by ID', () => {
    expect(service.byId().get('run')?.color).toBe('emerald');
  });

  it('labels in the active language, falling back to the ID for unknown types', () => {
    expect(service.labelOf('run')).toBe('Run');
    expect(service.labelOf('missing')).toBe('missing');
  });

  it('creates a raceType document with both labels under a slug ID', async () => {
    await service.create({
      en: '  Bike Race  ',
      hu: '  Kerékpárverseny  ',
      color: 'sky',
    });
    expect(angularFirestore.setDoc).toHaveBeenCalledWith(
      {
        col: raceTypesCollection,
        id: 'bike-race',
      },
      {
        color: 'sky',
        label: {
          en: 'Bike Race',
          hu: 'Kerékpárverseny',
        },
      },
    );
  });

  it('rejects duplicate IDs without overwriting existing types', async () => {
    vi.mocked(angularFirestore.getDoc).mockResolvedValue({
      exists: () => true,
    } as never);
    await expect(
      service.create({
        en: 'Run',
        hu: 'Futás',
        color: 'sky',
      }),
    ).rejects.toEqual(new RaceTypeDuplicateError('duplicate'));
    expect(angularFirestore.setDoc).not.toHaveBeenCalled();
  });

  it('updates only the color of an existing race type', async () => {
    await service.update('run', 'sky');
    expect(angularFirestore.updateDoc).toHaveBeenCalledWith(
      {
        col: raceTypesCollection,
        id: 'run',
      },
      {
        color: 'sky',
      },
    );
  });

  it('deletes the raceType document', async () => {
    await service.remove('run');
    expect(angularFirestore.deleteDoc).toHaveBeenCalledWith({
      col: raceTypesCollection,
      id: 'run',
    });
  });
});
