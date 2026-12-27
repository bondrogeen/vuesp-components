export const I2C_ADDRESS_MIN = 0x08;
export const I2C_ADDRESS_MAX = 0x77;
export const I2C_MAX_BYTES = 32;
export const I2C_DATA_SIZE = 112;
export const I2C_KHZ_DEFAULT = 400;
export const I2C_KHZ_PRESETS: readonly number[] = [100, 400, 1000];

export const normalizeI2cKhz = (value: number): number =>
  !Number.isFinite(value) || value <= 0 ? 0 : Math.round(value >= 10000 ? value / 1000 : value);

export const isI2cKhzValid = (khz: number): boolean => I2C_KHZ_PRESETS.includes(khz);

export const I2C_STATUS = {
  INVALID: 1,
  BUSY: 2,
  NACK: 3,
  IO: 4,
} as const;

export const parseI2cNumber = (input: string): number | null => {
  const text = input.trim();
  if (!text) return null;

  const isHex = text.startsWith('0x') || text.startsWith('0X');
  const digits = isHex ? text.slice(2) : text;
  if (!digits) return null;

  const pattern = isHex ? /^[0-9a-fA-F]+$/ : /^[0-9]+$/;
  if (!pattern.test(digits)) return null;

  const value = Number.parseInt(digits, isHex ? 16 : 10);
  if (!Number.isSafeInteger(value) || value < 0) return null;
  return value;
};

export const formatI2cHex = (value: number): string =>
  `0x${value.toString(16).padStart(2, '0')}`;

export const parseI2cHexBytes = (input: string): number[] | null => {
  const text = input.trim();
  if (!text) return null;

  const tokens = text.split(/[\s,;]+/);
  if (tokens.length > I2C_MAX_BYTES) return null;

  const bytes: number[] = [];
  for (const token of tokens) {
    const match = /^(?:0[xX])?([0-9a-fA-F]{1,2})$/.exec(token);
    if (!match) return null;
    bytes.push(Number.parseInt(match[1], 16));
  }

  return bytes.length > 0 ? bytes : null;
};

export const formatI2cBytes = (bytes: readonly number[]): string =>
  bytes
    .map((byte) => byte.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
