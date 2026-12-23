export interface II2cDevice {
  address: number;
  hex: string;
}

export interface II2cScanResult {
  count: number;
  elapsedMs: number;
  devices: II2cDevice[];
}

export interface II2cWriteResult {
  address: number;
  hex: string;
  register: number | null;
  registerHex: string;
  written: number;
}

export interface II2cReadResult {
  address: number;
  addressHex: string;
  register: number | null;
  registerHex: string;
  bytes: number[];
  hexBytes: string;
  elapsedMs: number;
}

export interface IParsedI2cRequest {
  address: number;
  register: number | null;
}
