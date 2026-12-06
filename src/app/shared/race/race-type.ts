import { required, schema } from '@angular/forms/signals';
import Aura from '@primeuix/themes/aura';

const { borderRadius, ...shadeColors } = Aura.primitive ?? {};
export const RACE_TYPE_PALETTE = shadeColors as Record<
  string,
  Record<number, string>
>;

export interface RaceType {
  id: string;
  color: string;
}

export interface RaceTypeInput {
  en: string;
  hu: string;
  color: string;
}

export type RaceTypeUpdateInput = Pick<RaceType, 'color'>;

export const raceTypeSchema = schema<RaceTypeInput>((type) => {
  required(type.en, {
    message: 'admin.errors.required',
  });
  required(type.hu, {
    message: 'admin.errors.required',
  });
  required(type.color, {
    message: 'admin.errors.required',
  });
});
