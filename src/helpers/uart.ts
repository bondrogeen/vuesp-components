export const UART_ROLE_RX = 1;
export const UART_ROLE_TX = 2;
export const UART_ROLE_DE = 3;

export const UART_OWNER_FREE = 0;
export const UART_OWNER_USB_BRIDGE = 3;
export const UART_OWNER_I2C = 4;

export interface IUartPort {
  gpio: number;
  role: number;
  channel: number;
  owner: number;
}

export interface IUartChannel {
  channel: number;
  rxPin: number;
  txPin: number;
  dePin: number | null;
}

const isUartRole = (role: number): boolean =>
  role === UART_ROLE_RX || role === UART_ROLE_TX || role === UART_ROLE_DE;

const collectUsbChannels = (ports: readonly IUartPort[]): Set<number> => {
  const channels = new Set<number>();

  for (const port of ports) {
    if (port.owner === UART_OWNER_USB_BRIDGE && port.channel > 0) channels.add(port.channel);
  }

  return channels;
};

interface IChannelDraft {
  rxPin: number | null;
  txPin: number | null;
  dePin: number | null;
  isValid: boolean;
}

const setUniquePin = (current: number | null, pin: number): { pin: number | null; isValid: boolean } =>
  current === null ? { pin, isValid: true } : { pin: current, isValid: false };

// Shared UART channels are grouped by `channel` from owner=0 pins in GPIO.
// Incomplete, duplicate or USB-bridge-reserved channels are ignored.
export const getAssignedUartChannels = (ports: readonly IUartPort[]): IUartChannel[] => {
  const usbChannels = collectUsbChannels(ports);
  const drafts = new Map<number, IChannelDraft>();

  for (const port of ports) {
    if (port.channel <= 0 || usbChannels.has(port.channel)) continue;
    if (port.owner !== UART_OWNER_FREE || !isUartRole(port.role)) continue;

    let draft = drafts.get(port.channel);
    if (!draft) {
      draft = { rxPin: null, txPin: null, dePin: null, isValid: true };
      drafts.set(port.channel, draft);
    }

    if (port.role === UART_ROLE_RX) {
      const result = setUniquePin(draft.rxPin, port.gpio);
      draft.rxPin = result.pin;
      draft.isValid &&= result.isValid;
    } else if (port.role === UART_ROLE_TX) {
      const result = setUniquePin(draft.txPin, port.gpio);
      draft.txPin = result.pin;
      draft.isValid &&= result.isValid;
    } else {
      const result = setUniquePin(draft.dePin, port.gpio);
      draft.dePin = result.pin;
      draft.isValid &&= result.isValid;
    }
  }

  const channels: IUartChannel[] = [];

  for (const [channel, draft] of drafts) {
    if (!draft.isValid) continue;
    if (draft.rxPin === null || draft.txPin === null || draft.rxPin === draft.txPin) continue;
    channels.push({
      channel,
      rxPin: draft.rxPin,
      txPin: draft.txPin,
      dePin: draft.dePin,
    });
  }

  return channels.sort((a, b) => a.channel - b.channel);
};

export const findUartChannel = (
  ports: readonly IUartPort[],
  channel: number,
): IUartChannel | undefined =>
  channel > 0 ? getAssignedUartChannels(ports).find((item) => item.channel === channel) : undefined;

export const isUartChannelBusy = (channel: number, occupiedChannel: number | null | undefined): boolean =>
  channel > 0 && occupiedChannel === channel;

export const formatUartChannelLabel = (
  name: string | null | undefined,
  channel?: Partial<IUartChannel> | null,
): string => {
  const label = name || (channel?.channel ? `UART${channel.channel}` : '');
  if (!channel) return label;

  const pins: string[] = [];
  if (channel.rxPin !== null && channel.rxPin !== undefined) pins.push(`RX GPIO${channel.rxPin}`);
  if (channel.txPin !== null && channel.txPin !== undefined) pins.push(`TX GPIO${channel.txPin}`);
  if (channel.dePin !== null && channel.dePin !== undefined) pins.push(`DE GPIO${channel.dePin}`);

  return pins.length ? `${label} (${pins.join(', ')})` : label;
};

export interface IUartSerialState {
  channel?: number;
  enabled?: number;
  status?: number;
}

export interface IUartModbusState {
  channel?: number;
  role?: number;
}

const activeChannel = (value: unknown): number | null => {
  const channel = Number(value ?? 0);
  return Number.isInteger(channel) && channel > 0 ? channel : null;
};

// A module owns a UART channel only while it is actually running: Serial keeps
// its selected channel in config while disabled, and Modbus keeps role 0.
export const getActiveSerialUartChannel = (serial?: IUartSerialState | null): number | null => {
  const channel = activeChannel(serial?.channel);
  if (channel === null) return null;
  if (Number(serial?.enabled) !== 1) return null;
  if (Number(serial?.status) !== 1) return null;
  return channel;
};

export const isSerialUartActive = (serial?: IUartSerialState | null): boolean =>
  getActiveSerialUartChannel(serial) !== null;

export const getActiveModbusUartChannel = (modbus?: IUartModbusState | null): number | null => {
  const channel = activeChannel(modbus?.channel);
  if (channel === null) return null;
  const role = Number(modbus?.role ?? 0);
  if (!Number.isFinite(role) || role === 0) return null;
  return channel;
};

export const isModbusUartActive = (modbus?: IUartModbusState | null): boolean =>
  getActiveModbusUartChannel(modbus) !== null;
