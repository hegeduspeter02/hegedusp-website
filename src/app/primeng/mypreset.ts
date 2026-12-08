import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

export const MyPreset = definePreset(Aura, {
  components: {
    button: {
      extend: {
        accent: {
          background: '{yellow.200}',
          hoverBackground: '{yellow.300}',
          activeBackground: '{yellow.400}',
          borderColor: '{yellow.200}',
          hoverBorderColor: '{yellow.300}',
          activeBorderColor: '{yellow.400}',
          color: '{surface.700}',
          hoverColor: '{surface.800}',
          activeColor: '{surface.900}',
          focusRingColor: '{yellow.600}',
        },
      },
      css: ({ dt }) => `
        .p-button-accent {
          background: ${dt('button.accent.background')};
          border-color: ${dt('button.accent.border.color')};
          color: ${dt('button.accent.color')};
        }
        .p-button-accent:not(:disabled):hover {
          background: ${dt('button.accent.hover.background')};
          border-color: ${dt('button.accent.hover.border.color')};
          color: ${dt('button.accent.hover.color')};
        }
        .p-button-accent:not(:disabled):active {
          background: ${dt('button.accent.active.background')};
          border-color: ${dt('button.accent.active.border.color')};
          color: ${dt('button.accent.active.color')};
        }
        .p-button-accent:not(:disabled):focus-visible {
          outline-color: ${dt('button.accent.focus.ring.color')};
        }
      `,
    },
  },
});
