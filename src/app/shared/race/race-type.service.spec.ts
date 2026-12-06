import { TestBed } from '@angular/core/testing';
import * as angularFirestore from '@angular/fire/firestore';
import { Firestore } from '@angular/fire/firestore';
import { of } from 'rxjs';
import { RaceTypeIdError, RaceTypeService } from './race-type.service';

const transaction = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
}));
const batch = vi.hoisted(() => ({
  set: vi.fn(),
  delete: vi.fn(),
  commit: vi.fn(),
}));
const deleteFieldSentinel = vi.hoisted(() => ({
  _deleteField: true,
}));
const raceTypesCollection = vi.hoisted(() => ({
  path: 'raceTypes',
}));
const translationsCollection = vi.hoisted(() => ({
  path: 'translations',
}));

vi.mock('@angular/fire/firestore', () => ({
  Firestore: class Firestore {},
  collection: vi.fn((_firestore, path) =>
    path === 'translations' ? translationsCollection : raceTypesCollection,
  ),
  collectionData: vi.fn(),
  deleteField: vi.fn(() => deleteFieldSentinel),
  doc: vi.fn((col, id) => ({
    col,
    id,
  })),
  runTransaction: vi.fn((_firestore, callback) => callback(transaction)),
  updateDoc: vi.fn(),
  writeBatch: vi.fn(() => batch),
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
        },
      ]),
    );
    transaction.get.mockResolvedValue({
      exists: () => false,
    });
    batch.commit.mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Firestore,
          useValue: {},
        },
      ],
    });
    service = TestBed.inject(RaceTypeService);
  });

  it('creates a color-only raceType document and syncs en/hu translations', async () => {
    expect(service.byId().get('run')?.color).toBe('emerald');
    await service.create({
      en: '  Bike Race  ',
      hu: '  Kerékpárverseny  ',
      color: 'sky',
    });
    expect(transaction.set).toHaveBeenCalledWith(
      {
        col: raceTypesCollection,
        id: 'bike-race',
      },
      {
        color: 'sky',
      },
    );
    expect(transaction.set).toHaveBeenCalledWith(
      {
        col: translationsCollection,
        id: 'en',
      },
      {
        raceTypes: {
          'bike-race': 'Bike Race',
        },
      },
      {
        merge: true,
      },
    );
    expect(transaction.set).toHaveBeenCalledWith(
      {
        col: translationsCollection,
        id: 'hu',
      },
      {
        raceTypes: {
          'bike-race': 'Kerékpárverseny',
        },
      },
      {
        merge: true,
      },
    );
  });

  it('rejects empty slugs without writing', async () => {
    await expect(
      service.create({
        en: '!!!',
        hu: 'Valami',
        color: 'sky',
      }),
    ).rejects.toEqual(new RaceTypeIdError('invalid'));
    expect(angularFirestore.runTransaction).not.toHaveBeenCalled();
  });

  it('rejects duplicate IDs without overwriting existing types', async () => {
    transaction.get.mockResolvedValue({
      exists: () => true,
    });
    await expect(
      service.create({
        en: 'Run',
        hu: 'Futás',
        color: 'sky',
      }),
    ).rejects.toEqual(new RaceTypeIdError('duplicate'));
    expect(transaction.set).not.toHaveBeenCalled();
  });

  it('updates only color on an existing race type without modifying translations', async () => {
    await service.update('run', {
      color: '  sky  ',
    });
    expect(angularFirestore.updateDoc).toHaveBeenCalledWith(
      {
        col: raceTypesCollection,
        id: 'run',
      },
      {
        color: 'sky',
      },
    );
    expect(batch.set).not.toHaveBeenCalled();
    expect(batch.commit).not.toHaveBeenCalled();
  });

  it('deletes the raceType document and removes its translation keys', async () => {
    await service.remove('run');
    expect(batch.delete).toHaveBeenCalledWith({
      col: raceTypesCollection,
      id: 'run',
    });
    expect(batch.set).toHaveBeenCalledWith(
      {
        col: translationsCollection,
        id: 'en',
      },
      {
        raceTypes: {
          run: deleteFieldSentinel,
        },
      },
      {
        merge: true,
      },
    );
    expect(batch.set).toHaveBeenCalledWith(
      {
        col: translationsCollection,
        id: 'hu',
      },
      {
        raceTypes: {
          run: deleteFieldSentinel,
        },
      },
      {
        merge: true,
      },
    );
    expect(batch.commit).toHaveBeenCalled();
  });
});
