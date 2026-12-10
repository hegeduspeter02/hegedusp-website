import { Injectable, inject } from '@angular/core';
import {
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  Firestore,
  getDocs,
  limit,
  orderBy,
  type Query,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { collectionSignal } from '../firestore';
import type { Race, RaceInput } from './race';

type RaceDocument = Omit<
  Race,
  'startDate' | 'endDate' | 'createdAt' | 'updatedAt'
> & {
  startDate: Timestamp;
  endDate: Timestamp;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

const now = () => Timestamp.now();

const trimmed = (input: RaceInput) => ({
  name: input.name.trim(),
  startDate: input.startDate,
  endDate: input.endDate,
  location: input.location.trim(),
  types: input.types,
  resultUrl: input.resultUrl.trim(),
});

@Injectable({
  providedIn: 'root',
})
export class RaceService {
  private readonly col = collection(inject(Firestore), 'races');

  readonly races = collectionSignal(
    collectionData(
      query(this.col, orderBy('startDate', 'desc')) as Query<RaceDocument>,
      {
        idField: 'id',
      },
    ),
    'races',
    ({ startDate, endDate, createdAt, updatedAt, ...race }): Race => ({
      ...race,
      startDate: startDate.toDate(),
      endDate: endDate.toDate(),
      createdAt: (createdAt ?? now()).toDate(),
      updatedAt: (updatedAt ?? now()).toDate(),
    }),
  );

  create(input: RaceInput) {
    return addDoc(this.col, {
      ...trimmed(input),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  update(id: string, input: RaceInput) {
    return updateDoc(doc(this.col, id), {
      ...trimmed(input),
      updatedAt: serverTimestamp(),
    });
  }

  async hasRacesOfType(typeId: string) {
    const snapshot = await getDocs(
      query(this.col, where('types', 'array-contains', typeId), limit(1)),
    );
    return !snapshot.empty;
  }

  remove(id: string) {
    return deleteDoc(doc(this.col, id));
  }
}
