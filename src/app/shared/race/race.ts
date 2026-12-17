import { pattern, required, schema } from '@angular/forms/signals';
import { requiredTrimmed } from './validation';

export interface Race {
  id: string;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  location: string;
  types: string[];
  resultUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

export type RaceInput = Omit<Race, 'id' | 'createdAt' | 'updatedAt'>;

export const raceSchema = schema<RaceInput>((race) => {
  const message = 'admin.errors.required';
  requiredTrimmed(race.name, message);
  required(race.startDate, {
    message,
  });
  required(race.endDate, {
    message,
  });
  requiredTrimmed(race.location, message);
  requiredTrimmed(race.types, message);
  pattern(race.resultUrl, /^https?:\/\/\S+$/, {
    when: ({ value }) => Boolean(value().trim()),
    message: 'admin.errors.url',
  });
});
