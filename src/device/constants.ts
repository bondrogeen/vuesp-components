/** Wire-level port modes from the Vuesp protocol v2 `PORT` enum. */
export const PORT_MODES = {
  NONE: 0,
  INPUT: 1,
  INPUT_PULLUP: 2,
  OUTPUT: 4,
  OUTPUT_OPEN_DRAIN: 8,
  PWM: 16,
  ONEWIRE: 32,
  ADC: 64,
  DAC: 128,
} as const;
