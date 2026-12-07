import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, type Observable, of } from 'rxjs';

/** Maps a live Firestore collection stream to a signal; empty until loaded or on error. */
export function collectionSignal<TDoc, T>(
  docs$: Observable<TDoc[]>,
  label: string,
  mapDoc: (doc: TDoc) => T,
) {
  return toSignal(
    docs$.pipe(
      map((docs) => docs.map((doc) => mapDoc(doc))),
      catchError((error) => {
        console.error(`Failed to load ${label} from Firestore`, error);
        return of([] as T[]);
      }),
    ),
    {
      initialValue: [] as T[],
    },
  );
}
