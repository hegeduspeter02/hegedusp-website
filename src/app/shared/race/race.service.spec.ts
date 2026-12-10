import { TestBed } from '@angular/core/testing';
import * as angularFirestore from '@angular/fire/firestore';
import { Firestore, Timestamp } from '@angular/fire/firestore';
import { of, throwError } from 'rxjs';
import type { RaceInput } from './race';
import { RaceService } from './race.service';

vi.mock('@angular/fire/firestore', async () => {
  const { Timestamp } = await import('firebase/firestore');
  return {
    Firestore: class Firestore {},
    Timestamp,
    collection: vi.fn(),
    collectionData: vi.fn(),
    query: vi.fn(),
    where: vi.fn(),
    limit: vi.fn(),
    getDocs: vi.fn(),
    orderBy: vi.fn(),
    addDoc: vi.fn(),
    deleteDoc: vi.fn(),
    doc: vi.fn(),
    updateDoc: vi.fn(),
    serverTimestamp: vi.fn(),
  };
});

describe('RaceService', () => {
  const firestore = {
    collection: vi.mocked(angularFirestore.collection),
    collectionData: vi.mocked(angularFirestore.collectionData),
    addDoc: vi.mocked(angularFirestore.addDoc),
    doc: vi.mocked(angularFirestore.doc),
    updateDoc: vi.mocked(angularFirestore.updateDoc),
    serverTimestamp: vi.mocked(angularFirestore.serverTimestamp),
  };
  const startDate = new Date('2026-05-01T12:00:00Z');
  const endDate = new Date('2026-05-03T12:00:00Z');
  const input: RaceInput = {
    name: '  Race  ',
    startDate,
    endDate,
    location: '  Here  ',
    types: [
      'run',
    ],
    resultUrl: 'https://example.com/r',
  };
  const collectionRef = {
    collection: 'races',
  };
  const documentRef = {
    id: 'race-1',
  };
  const timestampSentinel = {
    serverTimestamp: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    firestore.collection.mockReturnValue(collectionRef as never);
    firestore.collectionData.mockReturnValue(of([]));
    firestore.doc.mockReturnValue(documentRef as never);
    firestore.addDoc.mockResolvedValue(documentRef as never);
    firestore.updateDoc.mockResolvedValue(undefined);
    firestore.serverTimestamp.mockReturnValue(timestampSentinel as never);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Firestore,
          useValue: {},
        },
      ],
    });
  });

  it('creates a race with trimmed fields and server timestamps', async () => {
    const service = TestBed.inject(RaceService);

    await service.create(input);
    expect(firestore.addDoc).toHaveBeenCalledWith(collectionRef, {
      name: 'Race',
      startDate,
      endDate,
      location: 'Here',
      types: [
        'run',
      ],
      resultUrl: 'https://example.com/r',
      createdAt: timestampSentinel,
      updatedAt: timestampSentinel,
    });
  });

  it('updates a race with trimmed fields and a server timestamp', async () => {
    const service = TestBed.inject(RaceService);

    await service.update('race-1', input);
    expect(firestore.doc).toHaveBeenCalledWith(collectionRef, 'race-1');
    expect(firestore.updateDoc).toHaveBeenCalledWith(documentRef, {
      name: 'Race',
      startDate,
      endDate,
      location: 'Here',
      types: [
        'run',
      ],
      resultUrl: 'https://example.com/r',
      updatedAt: timestampSentinel,
    });
  });

  it('maps Firestore timestamps to dates', () => {
    firestore.collectionData.mockReturnValue(
      of([
        {
          id: '1',
          name: 'Race A',
          location: 'Here',
          types: [
            'run',
          ],
          startDate: Timestamp.fromDate(startDate),
          endDate: Timestamp.fromDate(endDate),
          resultUrl: 'https://example.com/r',
        },
      ]),
    );

    expect(TestBed.inject(RaceService).races()).toEqual([
      {
        id: '1',
        name: 'Race A',
        location: 'Here',
        types: [
          'run',
        ],
        startDate,
        endDate,
        resultUrl: 'https://example.com/r',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      },
    ]);
  });

  it('falls back to an empty list when the Firestore stream errors', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    firestore.collectionData.mockReturnValue(
      throwError(() => new Error('offline')),
    );
    const service = TestBed.inject(RaceService);

    expect(service.races()).toEqual([]);
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });

  it.each([
    [
      false,
      true,
    ],
    [
      true,
      false,
    ],
  ])('reports races of a type (empty=%s -> %s)', async (empty, expected) => {
    const queryRef = {
      query: true,
    };
    vi.mocked(angularFirestore.where).mockReturnValue('where' as never);
    vi.mocked(angularFirestore.limit).mockReturnValue('limit' as never);
    vi.mocked(angularFirestore.query).mockReturnValue(queryRef as never);
    vi.mocked(angularFirestore.getDocs).mockResolvedValue({
      empty,
    } as never);

    await expect(
      TestBed.inject(RaceService).hasRacesOfType('run'),
    ).resolves.toBe(expected);
    expect(angularFirestore.where).toHaveBeenCalledWith(
      'types',
      'array-contains',
      'run',
    );
    expect(angularFirestore.getDocs).toHaveBeenCalledWith(queryRef);
  });
});
