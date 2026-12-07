import { type Translation, TranslocoTestingModule } from '@jsverse/transloco';

/** Preloaded Transloco for tests; the first language is the default one. */
export const translocoTesting = (
  langs: Record<string, Translation> = {
    en: {},
  },
) =>
  TranslocoTestingModule.forRoot({
    langs,
    translocoConfig: {
      availableLangs: Object.keys(langs),
      defaultLang: Object.keys(langs)[0],
    },
    preloadLangs: true,
  });
