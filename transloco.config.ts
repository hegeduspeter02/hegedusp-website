import { TranslocoGlobalConfig } from '@jsverse/transloco-utils';

const config: TranslocoGlobalConfig = {
  defaultLang: 'hu',
  langs: [
    'en',
    'hu',
  ],
  rootTranslationsPath: 'public/assets/i18n',
  keysManager: {
    output: 'public/assets/i18n',
  },
};

export default config;
