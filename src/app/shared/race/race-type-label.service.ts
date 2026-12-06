import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { collection, collectionData, Firestore } from '@angular/fire/firestore';
import { TranslocoService } from '@jsverse/transloco';
import { catchError, map, of } from 'rxjs';
import { Language } from '../../utils/enums';
import type { RaceType } from './race-type';

interface RawTranslationDocument {
  id?: unknown;
  raceTypes?: unknown;
}

type RaceTypeTranslations = Map<string, Map<string, string>>;

@Injectable({
  providedIn: 'root',
})
export class RaceTypeLabelService {
  private readonly firestore = inject(Firestore);
  private readonly transloco = inject(TranslocoService);
  private readonly translations = toSignal(
    collectionData(collection(this.firestore, 'translations'), {
      idField: 'id',
    }).pipe(
      map((docs): RaceTypeTranslations => {
        const byLang: RaceTypeTranslations = new Map();
        for (const raw of docs as RawTranslationDocument[]) {
          if (
            typeof raw.id !== 'string' ||
            !raw.raceTypes ||
            typeof raw.raceTypes !== 'object' ||
            Array.isArray(raw.raceTypes)
          ) {
            continue;
          }
          const entries = new Map<string, string>();
          for (const [key, value] of Object.entries(raw.raceTypes)) {
            if (typeof value === 'string' && value.trim()) {
              entries.set(key, value);
            }
          }
          byLang.set(raw.id, entries);
        }
        return byLang;
      }),
      catchError((error) => {
        console.error(
          'Failed to load race type translations from Firestore',
          error,
        );
        return of(new Map<string, Map<string, string>>());
      }),
    ),
    {
      initialValue: new Map<string, Map<string, string>>(),
    },
  );

  labelFor(id: string, lang: Language): string {
    return this.translations().get(lang)?.get(id) ?? '';
  }

  label(type: RaceType | string): string {
    const id = typeof type === 'string' ? type : type.id;
    const byLang = this.translations();
    const active = this.transloco.activeLang();
    return (
      byLang.get(active)?.get(id) ??
      byLang.get(Language.English)?.get(id) ??
      byLang.get(Language.Hungarian)?.get(id) ??
      id
    );
  }
}
