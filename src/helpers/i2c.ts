export const I2C_ADDRESS_MIN = 0x08;
export const I2C_ADDRESS_MAX = 0x77;
export const I2C_MAX_BYTES = 32;
export const I2C_DATA_SIZE = 112;
export const I2C_FREQUENCY_DEFAULT = 400000;
export const I2C_KHZ_DEFAULT = 400;
export const I2C_KHZ_PRESETS: readonly number[] = [100, 400, 1000];

export const normalizeI2cKhz = (value: number): number =>
  !Number.isFinite(value) || value <= 0 ? 0 : Math.round(value >= 10000 ? value / 1000 : value);

export const isI2cKhzValid = (khz: number): boolean => I2C_KHZ_PRESETS.includes(khz);

const PORT_ROLE_I2C_SDA = 4;
const PORT_ROLE_I2C_SCL = 5;
const PORT_OWNER_I2C = 4;

export const I2C_STATUS = {
  INVALID: 1,
  BUSY: 2,
  NACK: 3,
  IO: 4,
} as const;

export interface II2cPins {
  sda: number | null;
  scl: number | null;
  frequency: number | null;
  isConfigured: boolean;
}

interface IPinAccumulator {
  sda: number | null;
  scl: number | null;
  frequency: number | null;
}

const ROLE_FIELDS = [
  'role',
  'owner',
  'service',
  'function',
  'name',
  'label',
  'type',
  'capability',
  'purpose',
] as const;
const PIN_FIELDS = ['gpio', 'pin'] as const;
const FREQUENCY_FIELDS = ['frequency', 'freq', 'clock', 'speed', 'khz'] as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toPin = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;

const toFrequency = (key: string, value: unknown): number | null => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
  const hz = key.toLowerCase().includes('khz') ? value * 1000 : value;
  return Math.round(hz);
};

const roleHint = (record: Record<string, unknown>, key: string): string => {
  const parts: string[] = [key];

  for (const field of ROLE_FIELDS) {
    const value = record[field];
    if (typeof value === 'string' || typeof value === 'number') parts.push(String(value));
  }

  return parts.join(' ').toLowerCase();
};

const firstPin = (record: Record<string, unknown>): number | null => {
  for (const field of PIN_FIELDS) {
    const pin = toPin(record[field]);
    if (pin !== null) return pin;
  }

  return null;
};

const readFrequency = (record: Record<string, unknown>): number | null => {
  for (const [key, value] of Object.entries(record)) {
    const lower = key.toLowerCase();
    if (!FREQUENCY_FIELDS.some((field) => lower.includes(field))) continue;
    const frequency = toFrequency(key, value);
    if (frequency !== null) return frequency;
  }

  return null;
};

const portRole = (record: Record<string, unknown>): number | null =>
  typeof record.role === 'number' ? record.role : null;

const portOwner = (record: Record<string, unknown>): number | null =>
  typeof record.owner === 'number' ? record.owner : null;

const isI2cRecord = (record: Record<string, unknown>, hint: string): boolean => {
  const role = portRole(record);
  const owner = portOwner(record);
  return (
    hint.includes('i2c') ||
    owner === PORT_OWNER_I2C ||
    role === PORT_ROLE_I2C_SDA ||
    role === PORT_ROLE_I2C_SCL
  );
};

const recordSdaScl = (record: Record<string, unknown>, hint: string): { sda: boolean; scl: boolean } => {
  const role = portRole(record);
  return {
    sda: role === PORT_ROLE_I2C_SDA || hint.includes('sda'),
    scl: role === PORT_ROLE_I2C_SCL || hint.includes('scl'),
  };
};

const applyNumericField = (
  key: string,
  value: unknown,
  out: IPinAccumulator,
  allowPlain: boolean,
): boolean => {
  const lower = key.toLowerCase();
  if (!allowPlain && !lower.includes('i2c')) return false;

  if (lower.includes('sda')) {
    const pin = toPin(value);
    if (pin !== null) {
      out.sda ??= pin;
      return true;
    }
  }

  if (lower.includes('scl')) {
    const pin = toPin(value);
    if (pin !== null) {
      out.scl ??= pin;
      return true;
    }
  }

  if (FREQUENCY_FIELDS.some((field) => lower.includes(field))) {
    const frequency = toFrequency(key, value);
    if (frequency !== null) {
      out.frequency ??= frequency;
      return true;
    }
  }

  return false;
};

const scanServicePins = (source: unknown, out: IPinAccumulator, allowPlain = true): void => {
  if (Array.isArray(source)) {
    for (const item of source) scanServicePins(item, out, allowPlain);
    return;
  }

  if (!isRecord(source)) return;

  const hint = roleHint(source, '');
  const acceptPlain = allowPlain || hint.includes('i2c');

  for (const [key, value] of Object.entries(source)) {
    if (applyNumericField(key, value, out, acceptPlain)) continue;

    if (isRecord(value) || Array.isArray(value)) {
      const lower = key.toLowerCase();

      if (isRecord(value) && (lower.includes('sda') || lower.includes('scl'))) {
        const pin = firstPin(value);
        if (pin !== null) {
          if (lower.includes('sda')) out.sda ??= pin;
          else out.scl ??= pin;
        }
        const frequency = readFrequency(value);
        if (frequency !== null) out.frequency ??= frequency;
        continue;
      }

      if (
        lower.includes('i2c') ||
        lower === 'pins' ||
        lower === 'ports' ||
        lower === 'servicepins' ||
        acceptPlain
      ) {
        scanServicePins(value, out, true);
      }
      continue;
    }
  }

  const pin = firstPin(source);
  if (pin !== null && (acceptPlain || isI2cRecord(source, hint))) {
    const { sda, scl } = recordSdaScl(source, hint);
    if (sda) out.sda ??= pin;
    if (scl) out.scl ??= pin;
  }

  const frequency = readFrequency(source);
  if (frequency !== null) out.frequency ??= frequency;
};

const scanPorts = (ports: unknown, out: IPinAccumulator): void => {
  if (!isRecord(ports)) return;

  for (const [key, value] of Object.entries(ports)) {
    if (!isRecord(value)) continue;

    const hint = roleHint(value, key);
    if (!isI2cRecord(value, hint)) continue;

    const pin = firstPin(value);
    if (pin !== null) {
      const { sda, scl } = recordSdaScl(value, hint);
      if (sda) out.sda ??= pin;
      else if (scl) out.scl ??= pin;
    }
  }
};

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

export const resolveI2cPins = (source: unknown): II2cPins => {
  const out: IPinAccumulator = { sda: null, scl: null, frequency: null };

  if (!isRecord(source)) {
    scanServicePins(source, out, true);
  } else {
    for (const field of ['servicePins', 'i2cPins', 'servicePorts', 'i2cConfig', 'pins']) {
      if (field in source) scanServicePins(source[field], out, true);
    }

    scanPorts(source.ports, out);

    if (isRecord(source.i2c)) scanServicePins(source.i2c, out, true);

    for (const [key, value] of Object.entries(source)) {
      const lower = key.toLowerCase();
      if (!lower.includes('i2c')) continue;
      if (!FREQUENCY_FIELDS.some((field) => lower.includes(field))) continue;
      const frequency = toFrequency(key, value);
      if (frequency !== null) out.frequency ??= frequency;
    }
  }

  const isConfigured =
    out.sda !== null && out.scl !== null && out.sda !== out.scl;
  const frequency = out.frequency ?? (isConfigured ? I2C_FREQUENCY_DEFAULT : null);

  return { sda: out.sda, scl: out.scl, frequency, isConfigured };
};
