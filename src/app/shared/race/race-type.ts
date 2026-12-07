import { required, schema } from '@angular/forms/signals';
import Aura from '@primeuix/themes/aura';
import type { Language } from '../../utils/enums';
import { requiredTrimmed } from './validation';

const { borderRadius, ...shadeColors } = Aura.primitive ?? {};
export const RACE_TYPE_PALETTE = shadeColors as Record<
  string,
  Record<number, string>
>;

export interface RaceType {
  id: string;
  color: string;
  label: Record<Language, string>;
}

export interface RaceTypeInput {
  en: string;
  hu: string;
  color: string;
}

export const raceTypeSchema = schema<RaceTypeInput>((type) => {
  const message = 'admin.errors.required';
  requiredTrimmed(type.en, message);
  requiredTrimmed(type.hu, message);
  required(type.color, {
    message,
  });
});
