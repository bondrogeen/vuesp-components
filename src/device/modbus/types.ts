import type { IDeviceServiceFeatures, IDeviceServicePinMap } from '../types';

export interface IModbusMapRow {
  count: number;
  source: string;
  invert?: boolean;
  label?: string;
}

export interface IModbusMapPin {
  gpio: number;
  register: number;
}

export interface IModbusMapSystem {
  register: number;
  count: number;
  type: string;
  access: 'r' | 'rw';
  source: string;
  index: number;
  label?: string;
}

export interface IModbusMap {
  version: number;
  hardware: {
    role?: string;
    rx?: number;
    tx?: number;
    de?: number;
    coils?: IModbusMapRow;
    discretes?: IModbusMapRow;
    adc?: IModbusMapPin[];
    dac?: IModbusMapPin[];
  };
  bank: { start: number; count: number };
  system: IModbusMapSystem[];
}

export interface IModbusDevice {
  id: string;
  name: string;
  address: number;
  enabled: number;
  interval: number;
  timeout: number;
  retries: number;
}

export interface IModbusPoint {
  device: number;
  id: string;
  name: string;
  fc: number;
  address: number;
  local: number;
  type: number;
  flags: number;
  registers: number;
  decimals: number;
  scale: number;
  offset: number;
  unit: string;
}

export interface IModbusProfile {
  key?: number;
  command: number;
  version: number;
  deviceCount: number;
  pointCount: number;
  reserved: number[];
  devices: IModbusDevice[];
  points: IModbusPoint[];
}

export interface IModbusBank {
  key?: number;
  command: number;
  start: number;
  count: number;
  quality: number;
  cells: number[];
}

export interface IModbusRaw {
  key?: number;
  command: number;
  slave: number;
  function: number;
  address: number;
  length: number;
  autoCrc: number;
  request: number[];
  requestLen: number;
  response: number[];
  responseLen: number;
  status: number;
  reserved: number;
  elapsed: number;
}

export interface IModbus {
  key?: number;
  command: number;
  role: number;
  address: number;
  baud: number;
  dataBits: number;
  parity: number;
  stopBits: number;
  txPin: number;
  rxPin: number;
  dePin: number;
  status: number;
  lastFunction: number;
  lastAddress: number;
  lastError: number;
  requests: number;
  errors: number;
  point: number;
  ok: number;
  pad: number[];
  value: number;
  text: string;
  channel: number;
}

export interface IModbusStruct {
  set(key: string, data: Record<string, unknown>): ArrayBuffer | null | false;
  get(buffer: ArrayBuffer): { key: number; object: Record<string, unknown> } | null;
}

export interface IModbusServiceContext {
  map: IModbusMap;
  struct: IModbusStruct;
  main: Record<string, unknown>;
  board?: string;
  pinMap?: IDeviceServicePinMap;
  features?: IDeviceServiceFeatures;
  enums: {
    KEY: Record<string, number>;
    CMD: Record<string, number>;
    MODBUS: Record<string, number>;
  };
  send: (key: string, data?: Record<string, unknown>) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  onDialog?: (request: { value: boolean; title?: string; message?: string; callback?: () => void }) => void;
  onMessages?: (listener: (key: string, data?: unknown) => void) => () => void;
}

export interface IServiceModbusProps {
  context: IModbusServiceContext;
}
