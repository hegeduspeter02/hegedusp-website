import { computed, Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  collection,
  collectionData,
  deleteField,
  doc,
  Firestore,
  runTransaction,
  updateDoc,
  writeBatch,
} from '@angular/fire/firestore';
import { slug } from 'github-slugger';
import { catchError, map, of } from 'rxjs';
import { Language } from '../../utils/enums';
import type { RaceType, RaceTypeInput, RaceTypeUpdateInput } from './race-type';

interface RawRaceTypeDocument {
  id?: unknown;
  color?: unknown;
}

export class RaceTypeIdError extends Error {
  constructor(readonly reason: 'invalid' | 'duplicate') {
    super(`Race type ID is ${reason}`);
  }
}

@Injectable({
  providedIn: 'root',
})
export class RaceTypeService {
  private readonly firestore = inject(Firestore);
  private readonly col = collection(this.firestore, 'raceTypes');
  private readonly translationsCol = collection(this.firestore, 'translations');

  readonly types = toSignal(
    collectionData(this.col, {
      idField: 'id',
    }).pipe(
      map((docs): RaceType[] =>
        (docs as RawRaceTypeDocument[]).flatMap((raw) => {
          if (typeof raw.id !== 'string' || typeof raw.color !== 'string') {
            console.warn('Skipping malformed race type document', raw.id);
            return [];
          }
          return [
            {
              id: raw.id,
              color: raw.color,
            },
          ];
        }),
      ),
      catchError((error) => {
        console.error('Failed to load race types from Firestore', error);
        return of([] as RaceType[]);
      }),
    ),
    {
      initialValue: [] as RaceType[],
    },
  );

  readonly byId = computed(
    () =>
      new Map(
        this.types().map((type) => [
          type.id,
          type,
        ]),
      ),
  );

  async create(input: RaceTypeInput) {
    const en = input.en.trim();
    const hu = input.hu.trim();
    const color = input.color.trim();
    const id = slug(en);
    if (
      !id ||
      id === '.' ||
      id === '..' ||
      id.includes('/') ||
      /^__.*__$/.test(id) ||
      new TextEncoder().encode(id).length > 1500
    ) {
      throw new RaceTypeIdError('invalid');
    }

    const reference = doc(this.col, id);
    await runTransaction(this.firestore, async (transaction) => {
      if ((await transaction.get(reference)).exists()) {
        throw new RaceTypeIdError('duplicate');
      }
      transaction.set(reference, {
        color,
      });
      transaction.set(
        doc(this.translationsCol, Language.English),
        {
          raceTypes: {
            [id]: en,
          },
        },
        {
          merge: true,
        },
      );
      transaction.set(
        doc(this.translationsCol, Language.Hungarian),
        {
          raceTypes: {
            [id]: hu,
          },
        },
        {
          merge: true,
        },
      );
    });
  }

  update(id: string, input: RaceTypeUpdateInput) {
    return updateDoc(doc(this.col, id), {
      color: input.color.trim(),
    });
  }

  remove(id: string) {
    const batch = writeBatch(this.firestore);
    batch.delete(doc(this.col, id));
    batch.set(
      doc(this.translationsCol, Language.English),
      {
        raceTypes: {
          [id]: deleteField(),
        },
      },
      {
        merge: true,
      },
    );
    batch.set(
      doc(this.translationsCol, Language.Hungarian),
      {
        raceTypes: {
          [id]: deleteField(),
        },
      },
      {
        merge: true,
      },
    );
    return batch.commit();
  }
}
