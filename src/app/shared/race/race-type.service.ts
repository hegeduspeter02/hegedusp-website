import { computed, Injectable, inject } from '@angular/core';
import {
  collection,
  collectionData,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  type Query,
  setDoc,
  updateDoc,
} from '@angular/fire/firestore';
import { TranslocoService } from '@jsverse/transloco';
import { slug } from 'github-slugger';
import { Language } from '../../utils/enums';
import { collectionSignal } from '../firestore';
import type { RaceType, RaceTypeInput } from './race-type';

export class RaceTypeDuplicateError extends Error {
  constructor(readonly reason: string) {
    super(`Race type ID is ${reason}`);
  }
}

@Injectable({
  providedIn: 'root',
})
export class RaceTypeService {
  private readonly col = collection(inject(Firestore), 'raceTypes');
  private readonly transloco = inject(TranslocoService);

  readonly types = collectionSignal(
    collectionData(this.col as Query<RaceType>, {
      idField: 'id',
    }),
    'race types',
    (type) => type,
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

  label(type: RaceType) {
    const label = type.label;
    return label[this.transloco.activeLang() as Language];
  }

  labelOf(id: string) {
    const type = this.byId().get(id);
    return type ? this.label(type) : id;
  }

  async create({ en, hu, color }: RaceTypeInput) {
    const id = slug(en.trim());
    const reference = doc(this.col, id);
    if ((await getDoc(reference)).exists()) {
      throw new RaceTypeDuplicateError('duplicate');
    }
    await setDoc(reference, {
      color,
      label: {
        [Language.English]: en.trim(),
        [Language.Hungarian]: hu.trim(),
      },
    });
  }

  update(id: string, color: string) {
    return updateDoc(doc(this.col, id), {
      color,
    });
  }

  remove(id: string) {
    return deleteDoc(doc(this.col, id));
  }
}
