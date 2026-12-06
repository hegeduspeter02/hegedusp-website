import { required, schema, validate } from '@angular/forms/signals';
import { requiredTrimmed } from './validation';

export interface Race {
  id: string;
  name: string;
  date: Date;
  location: string;
  type: string;
  resultUrl?: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type RaceInput = Required<
  Pick<Race, 'name' | 'date' | 'location' | 'type' | 'resultUrl'>
>;

const RESULT_URL_PATTERN = /^https?:\/\/\S+$/;

export const raceSchema = schema<RaceInput>((race) => {
  const message = 'admin.errors.required';
  requiredTrimmed(race.name, message);
  required(race.date, {
    message,
  });
  requiredTrimmed(race.location, message);
  requiredTrimmed(race.type, message);
  requiredTrimmed(race.resultUrl, message);
  validate(race.resultUrl, ({ value }) => {
    const trimmed = value().trim();
    if (!trimmed) {
      return null;
    }
    return RESULT_URL_PATTERN.test(trimmed)
      ? null
      : {
          kind: 'url',
          message: 'admin.errors.url',
        };
  });
});
