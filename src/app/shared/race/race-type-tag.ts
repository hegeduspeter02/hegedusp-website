import { Component, computed, input } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { RACE_TYPE_PALETTE } from './race-type';

@Component({
  selector: 'app-race-type-tag',
  imports: [
    TagModule,
  ],
  template: `
    <p-tag
      class="border"
      [style.borderColor]="borderColor()"
      [value]="label()"
      [dt]="tagTokens()"
    />
  `,
})
export class RaceTypeTag {
  readonly color = input.required<string>();
  readonly label = input.required<string>();

  protected readonly borderColor = computed(
    () =>
      `color-mix(in srgb, ${RACE_TYPE_PALETTE[this.color()][500]} 40%, transparent 60%)`,
  );

  protected readonly tagTokens = computed(() => {
    const shade = RACE_TYPE_PALETTE[this.color()];
    return {
      primary: {
        background: `color-mix(in srgb, ${shade[500]} 20%, transparent 80%)`,
        color: shade[300],
      },
    };
  });
}
