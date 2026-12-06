import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  deleteField,
  doc,
  Firestore,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { catchError, map, of } from 'rxjs';
import type { Race, RaceInput } from './race';

interface RawRaceDocument {
  id?: unknown;
  name?: unknown;
  date?: unknown;
  location?: unknown;
  type?: unknown;
  resultUrl?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return value;
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    const parsed = value.toDate();
    return parsed instanceof Date ? parsed : null;
  }
  return null;
}

function toRace(raw: RawRaceDocument): Race | null {
  const date = toDate(raw.date);
  if (
    typeof raw.id !== 'string' ||
    typeof raw.name !== 'string' ||
    typeof raw.location !== 'string' ||
    typeof raw.type !== 'string' ||
    !date
  ) {
    return null;
  }
  const resultUrl =
    typeof raw.resultUrl === 'string' && raw.resultUrl.trim()
      ? raw.resultUrl.trim()
      : undefined;
  return {
    id: raw.id,
    name: raw.name,
    date,
    location: raw.location,
    type: raw.type,
    ...(resultUrl
      ? {
          resultUrl,
        }
      : {}),
    createdAt: toDate(raw.createdAt),
    updatedAt: toDate(raw.updatedAt),
  };
}

@Injectable({
  providedIn: 'root',
})
export class RaceService {
  private readonly firestore = inject(Firestore);
  private readonly col = collection(this.firestore, 'races');

  readonly races = toSignal(
    collectionData(query(this.col, orderBy('date', 'desc')), {
      idField: 'id',
    }).pipe(
      map((docs) =>
        (docs as RawRaceDocument[]).flatMap((raw) => {
          const race = toRace(raw);
          if (!race) {
            console.warn('Skipping malformed race document', raw.id);
            return [];
          }
          return [
            race,
          ];
        }),
      ),
      catchError((error) => {
        console.error('Failed to load races from Firestore', error);
        return of([] as Race[]);
      }),
    ),
    {
      initialValue: [] as Race[],
    },
  );

  async create(input: RaceInput): Promise<string> {
    const resultUrl = input.resultUrl.trim();
    const ref = await addDoc(this.col, {
      name: input.name.trim(),
      date: input.date,
      location: input.location.trim(),
      type: input.type.trim(),
      ...(resultUrl
        ? {
            resultUrl,
          }
        : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  }

  update(id: string, input: RaceInput): Promise<void> {
    const resultUrl = input.resultUrl.trim();
    return updateDoc(doc(this.col, id), {
      name: input.name.trim(),
      date: input.date,
      location: input.location.trim(),
      type: input.type.trim(),
      resultUrl: resultUrl || deleteField(),
      updatedAt: serverTimestamp(),
    });
  }

  async hasRacesOfType(typeId: string): Promise<boolean> {
    const snapshot = await getDocs(
      query(this.col, where('type', '==', typeId), limit(1)),
    );
    return !snapshot.empty;
  }

  remove(id: string): Promise<void> {
    return deleteDoc(doc(this.col, id));
  }
}
