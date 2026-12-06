import { TestBed } from '@angular/core/testing';
import * as angularFirestore from '@angular/fire/firestore';
import { Firestore, Timestamp } from '@angular/fire/firestore';
import { of, throwError } from 'rxjs';
import type { RaceInput } from './race';
import { RaceService } from './race.service';

const deleteFieldSentinel = vi.hoisted(() => ({
  deleteField: true,
}));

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
    deleteField: vi.fn(() => deleteFieldSentinel),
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
  const date = new Date('2026-05-01T12:00:00Z');
  const input: RaceInput = {
    name: '  Race  ',
    date,
    location: '  Here  ',
    type: 'run',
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

  it('creates a race with trimmed fields, omitted empty links, and server timestamps', async () => {
    const service = TestBed.inject(RaceService);

    await expect(service.create(input)).resolves.toBe('race-1');
    expect(firestore.addDoc).toHaveBeenCalledWith(collectionRef, {
      name: 'Race',
      date,
      location: 'Here',
      type: 'run',
      resultUrl: 'https://example.com/r',
      createdAt: timestampSentinel,
      updatedAt: timestampSentinel,
    });
  });

  it('deletes cleared link fields when updating a race', async () => {
    const service = TestBed.inject(RaceService);

    await service.update('race-1', {
      ...input,
      resultUrl: '',
    });
    expect(firestore.doc).toHaveBeenCalledWith(expect.anything(), 'race-1');
    expect(firestore.updateDoc).toHaveBeenCalledWith(documentRef, {
      name: 'Race',
      date,
      location: 'Here',
      type: 'run',
      resultUrl: deleteFieldSentinel,
      updatedAt: timestampSentinel,
    });
  });

  it('reads legacy numeric IDs, skips malformed docs, and handles missing fields', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const timestamp = Timestamp.fromDate(date);
    const created = new Date('2026-04-01T10:00:00Z');
    const updated = new Date('2026-04-02T10:00:00Z');
    firestore.collectionData.mockReturnValue(
      of([
        {
          id: '1',
          name: 'Race A',
          location: 'Here',
          type: 'run',
          date: timestamp,
          resultUrl: ' https://example.com/r ',
          createdAt: Timestamp.fromDate(created),
          updatedAt: Timestamp.fromDate(updated),
        },
        {
          id: '2',
          name: 'Race B',
          location: 'There',
          type: 'run',
          date: timestamp,
        },
        {
          id: '3',
          name: 'Race C',
          location: 'Elsewhere',
          type: 'run',
          date: timestamp,
          createdAt: null,
          updatedAt: null,
        },
        {
          id: 'bad',
          name: 'Broken',
        },
      ]),
    );
    const service = TestBed.inject(RaceService);

    expect(service.races()).toHaveLength(3);
    expect(service.races()[0].resultUrl).toBe('https://example.com/r');
    expect(service.races()[1].resultUrl).toBeUndefined();
    expect(service.races()[0].date).toEqual(date);
    expect(service.races()[0].createdAt).toEqual(created);
    expect(service.races()[0].updatedAt).toEqual(updated);
    expect(service.races()[1].createdAt).toBeNull();
    expect(service.races()[2].createdAt).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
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
    expect(angularFirestore.where).toHaveBeenCalledWith('type', '==', 'run');
    expect(angularFirestore.getDocs).toHaveBeenCalledWith(queryRef);
  });
});
