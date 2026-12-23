import {
  UART_OWNER_FREE,
  UART_OWNER_I2C,
  UART_OWNER_USB_BRIDGE,
  UART_ROLE_DE,
  UART_ROLE_RX,
  UART_ROLE_TX,
} from './uart';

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

export const PORT_ROLES = {
  GPIO: 0,
  UART_RX: UART_ROLE_RX,
  UART_TX: UART_ROLE_TX,
  UART_DE: UART_ROLE_DE,
  I2C_SDA: 4,
  I2C_SCL: 5,
} as const;

export const PORT_OWNERS = {
  FREE: UART_OWNER_FREE,
  USB_BRIDGE: UART_OWNER_USB_BRIDGE,
  I2C: UART_OWNER_I2C,
} as const;

export const GPIO_MODE_CAPABILITIES: Readonly<Record<number, string | null>> = {
  [PORT_MODES.INPUT]: 'input',
  [PORT_MODES.INPUT_PULLUP]: 'input',
  [PORT_MODES.OUTPUT]: 'output',
  [PORT_MODES.OUTPUT_OPEN_DRAIN]: 'output',
  [PORT_MODES.PWM]: 'pwm',
  [PORT_MODES.ONEWIRE]: 'onewire',
  [PORT_MODES.ADC]: 'adc',
  [PORT_MODES.DAC]: 'dac',
};

export const GPIO_MODE_ORDER: readonly number[] = [
  PORT_MODES.INPUT,
  PORT_MODES.INPUT_PULLUP,
  PORT_MODES.OUTPUT,
  PORT_MODES.OUTPUT_OPEN_DRAIN,
  PORT_MODES.PWM,
  PORT_MODES.ONEWIRE,
  PORT_MODES.ADC,
  PORT_MODES.DAC,
];

export const GPIO_SERVICE_MODE_BASE = 1000;
export const HIDDEN_RESERVED_REASONS: readonly string[] = ['flash', 'psram', 'unavailable'];

export interface IGpioServicePort {
  gpio: number;
  mode: number;
  role: number;
  owner: number;
  channel: number;
  disabled: number;
  list?: number;
  interrupt?: number;
  isButton?: number;
}

export interface IGpioPinInfo {
  gpio: number;
  capabilities: readonly string[];
  reserved: boolean;
  reason: string | null;
  note?: string;
}

export interface IGpioUartInfo {
  id: number;
  name: string;
  system: boolean;
  rx: boolean;
  tx: boolean;
  txOnly: boolean;
  note?: string;
}

export interface IGpioPinMap {
  i2c?: {
    supported: boolean;
    frequencies?: readonly number[];
    note?: string;
  };
  uarts: readonly IGpioUartInfo[];
  pins: readonly IGpioPinInfo[];
}

export interface IGpioServiceModeSelection {
  role: number;
  channel: number;
}

export interface IGpioPinServiceMode extends IGpioServiceModeSelection {
  value: number;
}

export interface IGpioPortModePatch {
  role: number;
  owner: number;
  channel: number;
  mode: number;
  disabled: number;
  interrupt: number;
  isButton: number;
}

export interface IGpioPinModeOptions {
  i2cEnabled?: boolean;
  usbChannels?: readonly number[];
}

export interface IGpioPortRef {
  role?: number;
  channel?: number;
  gpio?: number;
}

export type TGpioValidationCode =
  | 'i2cPair'
  | 'i2cSamePin'
  | 'i2cDuplicate'
  | 'pinUnavailable'
  | 'pinCapability'
  | 'pinBusy'
  | 'ownerUnsupported'
  | 'uartChannelUnsupported'
  | 'uartChannelBusy'
  | 'uartTxOnly'
  | 'uartChannelConflict'
  | 'uartPair'
  | 'uartSamePin'
  | 'uartDuplicateRole';

export interface IGpioValidationIssue {
  code: TGpioValidationCode;
  gpio?: number;
  role?: number;
  channel?: number;
  owner?: number;
  target?: IGpioPortRef;
}

export interface IGpioServiceValidationOptions {
  i2cEnabled?: boolean;
  usbChannels?: readonly number[];
}

const ROLE_CAPABILITIES: Readonly<Record<number, string>> = {
  [PORT_ROLES.UART_RX]: 'uart_rx',
  [PORT_ROLES.UART_TX]: 'uart_tx',
  [PORT_ROLES.UART_DE]: 'output',
  [PORT_ROLES.I2C_SDA]: 'i2c_sda',
  [PORT_ROLES.I2C_SCL]: 'i2c_scl',
};

const SERVICE_ROLES = new Set<number>([
  PORT_ROLES.UART_RX,
  PORT_ROLES.UART_TX,
  PORT_ROLES.UART_DE,
  PORT_ROLES.I2C_SDA,
  PORT_ROLES.I2C_SCL,
]);

export const isUartPortRole = (role: number): boolean =>
  role === PORT_ROLES.UART_RX || role === PORT_ROLES.UART_TX || role === PORT_ROLES.UART_DE;

export const isI2cPortRole = (role: number): boolean =>
  role === PORT_ROLES.I2C_SDA || role === PORT_ROLES.I2C_SCL;

export const isServicePortState = (port: IGpioServicePort): boolean =>
  port.role !== PORT_ROLES.GPIO || port.owner !== PORT_OWNERS.FREE;

export const isHiddenReservedReason = (reason: string | null | undefined): boolean =>
  Boolean(reason && HIDDEN_RESERVED_REASONS.includes(reason));

export const getPinInfoFromMap = (
  pinMap: IGpioPinMap | undefined,
  gpio: number,
): IGpioPinInfo | undefined => pinMap?.pins.find((pin) => pin.gpio === gpio);

export const getUartNameFromMap = (pinMap: IGpioPinMap | undefined, channel: number): string =>
  pinMap?.uarts.find((uart) => uart.id === channel)?.name ?? `UART${channel}`;

export const getServiceModeValue = (role: number, channel: number): number =>
  GPIO_SERVICE_MODE_BASE + channel * 10 + role;

export const decodeServiceModeValue = (value: number): IGpioServiceModeSelection | null => {
  if (!Number.isInteger(value) || value < GPIO_SERVICE_MODE_BASE) return null;

  const offset = value - GPIO_SERVICE_MODE_BASE;
  const channel = Math.floor(offset / 10);
  const role = offset % 10;
  if (!SERVICE_ROLES.has(role)) return null;

  return { role, channel };
};

export const buildPortModePatch = (
  port: IGpioServicePort,
  optionValue: number,
): Partial<IGpioPortModePatch> => {
  const service = decodeServiceModeValue(optionValue);

  if (service) {
    const isI2c = isI2cPortRole(service.role);
    return {
      role: service.role,
      owner: isI2c ? PORT_OWNERS.I2C : PORT_OWNERS.FREE,
      channel: isI2c ? 0 : service.channel,
      mode: PORT_MODES.NONE,
      disabled: 1,
      interrupt: 0,
      isButton: 0,
    };
  }

  const mode = optionValue > 0 ? optionValue : PORT_MODES.INPUT;
  const wasService = isServicePortState(port);

  if (wasService) {
    return {
      role: PORT_ROLES.GPIO,
      owner: PORT_OWNERS.FREE,
      channel: 0,
      mode,
      disabled: 0,
      interrupt: 0,
      isButton: 0,
    };
  }

  return {
    role: PORT_ROLES.GPIO,
    owner: PORT_OWNERS.FREE,
    channel: 0,
    mode,
    disabled: 0,
  };
};

export const isPinModeAvailable = (
  port: IGpioServicePort,
  pinMap: IGpioPinMap | undefined,
  mode: number,
): boolean => {
  if (((port.list ?? 0) & mode) === 0) return false;
  if (!pinMap) return true;

  const info = getPinInfoFromMap(pinMap, port.gpio);
  if (!info || info.reserved) return false;

  const capability = GPIO_MODE_CAPABILITIES[mode];
  return !capability || info.capabilities.includes(capability);
};

export const getPinOrdinaryModeValues = (
  port: IGpioServicePort,
  pinMap: IGpioPinMap | undefined,
): number[] => GPIO_MODE_ORDER.filter((mode) => isPinModeAvailable(port, pinMap, mode));

export const getPinServiceModes = (
  gpio: number,
  pinMap: IGpioPinMap | undefined,
  options: IGpioPinModeOptions = {},
): IGpioPinServiceMode[] => {
  if (!pinMap) return [];

  const info = getPinInfoFromMap(pinMap, gpio);
  if (!info || info.reserved) return [];

  const capabilities = new Set(info.capabilities);
  const usbChannels = new Set(options.usbChannels ?? []);
  const modes: IGpioPinServiceMode[] = [];

  const add = (role: number, channel: number) => {
    modes.push({ role, channel, value: getServiceModeValue(role, channel) });
  };

  if (options.i2cEnabled !== false && pinMap.i2c?.supported) {
    if (capabilities.has('bidirectional') && capabilities.has('i2c_sda')) {
      add(PORT_ROLES.I2C_SDA, 0);
    }
    if (capabilities.has('bidirectional') && capabilities.has('i2c_scl')) {
      add(PORT_ROLES.I2C_SCL, 0);
    }
  }

  for (const uart of pinMap.uarts) {
    if (uart.system || usbChannels.has(uart.id)) continue;

    if (uart.txOnly || !uart.rx) {
      if (uart.tx && capabilities.has('uart_tx')) add(PORT_ROLES.UART_TX, uart.id);
      continue;
    }
    if (!uart.tx) continue;

    if (capabilities.has('uart_tx')) add(PORT_ROLES.UART_TX, uart.id);
    if (capabilities.has('uart_rx')) add(PORT_ROLES.UART_RX, uart.id);
    if (capabilities.has('output')) add(PORT_ROLES.UART_DE, uart.id);
  }

  return modes;
};

interface IUartValidationState {
  rx: IGpioServicePort[];
  tx: IGpioServicePort[];
  de: IGpioServicePort[];
  owners: Set<number>;
}

const pushChannelIssue = (
  issues: IGpioValidationIssue[],
  code: TGpioValidationCode,
  channel: number,
  role?: number,
) => {
  issues.push({ code, channel, role });
};

export const validateGpioServicePorts = (
  ports: readonly IGpioServicePort[],
  pinMap?: IGpioPinMap,
  options: IGpioServiceValidationOptions = {},
): IGpioValidationIssue[] => {
  const issues: IGpioValidationIssue[] = [];
  const usbChannels = new Set(options.usbChannels ?? []);
  const seenPins = new Map<number, IGpioServicePort>();
  const i2cSda: IGpioServicePort[] = [];
  const i2cScl: IGpioServicePort[] = [];
  const channels = new Map<number, IUartValidationState>();

  for (const port of ports) {
    const duplicate = seenPins.get(port.gpio);
    if (duplicate) {
      issues.push({
        code: 'pinBusy',
        gpio: port.gpio,
        role: port.role,
        target: { gpio: duplicate.gpio, role: duplicate.role, channel: duplicate.channel },
      });
      continue;
    }
    seenPins.set(port.gpio, port);

    if (!isServicePortState(port)) continue;
    if (port.owner === PORT_OWNERS.USB_BRIDGE) continue;

    if (!SERVICE_ROLES.has(port.role)) {
      issues.push({
        code: 'ownerUnsupported',
        gpio: port.gpio,
        role: port.role,
        owner: port.owner,
      });
      continue;
    }

    const capability = ROLE_CAPABILITIES[port.role];

    if (pinMap) {
      const info = getPinInfoFromMap(pinMap, port.gpio);
      if (!info) {
        issues.push({ code: 'pinUnavailable', gpio: port.gpio, role: port.role });
      } else if (capability && !info.capabilities.includes(capability)) {
        issues.push({ code: 'pinCapability', gpio: port.gpio, role: port.role });
      }
    }

    if (isI2cPortRole(port.role)) {
      if (port.owner !== PORT_OWNERS.I2C || port.channel !== 0) {
        issues.push({
          code: 'ownerUnsupported',
          gpio: port.gpio,
          role: port.role,
          owner: port.owner,
          channel: port.channel,
        });
      }
      if (port.role === PORT_ROLES.I2C_SDA) i2cSda.push(port);
      else i2cScl.push(port);
      continue;
    }

    if (port.owner !== PORT_OWNERS.FREE) {
      issues.push({
        code: 'ownerUnsupported',
        gpio: port.gpio,
        role: port.role,
        owner: port.owner,
        channel: port.channel,
      });
    }

    if (port.channel <= 0) {
      issues.push({
        code: 'uartChannelUnsupported',
        gpio: port.gpio,
        role: port.role,
        channel: port.channel,
      });
      continue;
    }

    if (pinMap) {
      const uart = pinMap.uarts.find((item) => item.id === port.channel);
      if (!uart || uart.system) {
        issues.push({
          code: 'uartChannelUnsupported',
          gpio: port.gpio,
          role: port.role,
          channel: port.channel,
        });
      } else if (usbChannels.has(uart.id)) {
        issues.push({ code: 'uartChannelBusy', channel: uart.id, gpio: port.gpio, role: port.role });
      } else if (uart.txOnly) {
        if (port.role !== PORT_ROLES.UART_TX) {
          issues.push({
            code: 'uartTxOnly',
            gpio: port.gpio,
            role: port.role,
            channel: port.channel,
          });
        }
      } else if (
        (port.role === PORT_ROLES.UART_RX && !uart.rx) ||
        (port.role === PORT_ROLES.UART_TX && !uart.tx) ||
        (port.role === PORT_ROLES.UART_DE && (!uart.rx || !uart.tx))
      ) {
        issues.push({
          code: 'uartChannelUnsupported',
          gpio: port.gpio,
          role: port.role,
          channel: port.channel,
        });
      }
    } else if (usbChannels.has(port.channel)) {
      issues.push({ code: 'uartChannelBusy', channel: port.channel, gpio: port.gpio, role: port.role });
    }

    let state = channels.get(port.channel);
    if (!state) {
      state = { rx: [], tx: [], de: [], owners: new Set<number>() };
      channels.set(port.channel, state);
    }
    state.owners.add(port.owner);

    if (port.role === PORT_ROLES.UART_RX) state.rx.push(port);
    else if (port.role === PORT_ROLES.UART_TX) state.tx.push(port);
    else state.de.push(port);
  }

  if (i2cSda.length || i2cScl.length) {
    if ((i2cSda.length > 0) !== (i2cScl.length > 0)) {
      issues.push({ code: 'i2cPair' });
    }
    if (i2cSda.length > 1) {
      issues.push({ code: 'i2cDuplicate', role: PORT_ROLES.I2C_SDA });
    }
    if (i2cScl.length > 1) {
      issues.push({ code: 'i2cDuplicate', role: PORT_ROLES.I2C_SCL });
    }
    if (i2cSda.length && i2cScl.length && i2cSda[0].gpio === i2cScl[0].gpio) {
      issues.push({ code: 'i2cSamePin' });
    }
  }

  for (const [channel, state] of channels) {
    if (state.owners.size > 1) {
      pushChannelIssue(issues, 'uartChannelConflict', channel);
    }
    if (state.rx.length > 1) {
      pushChannelIssue(issues, 'uartDuplicateRole', channel, PORT_ROLES.UART_RX);
    }
    if (state.tx.length > 1) {
      pushChannelIssue(issues, 'uartDuplicateRole', channel, PORT_ROLES.UART_TX);
    }
    if (state.de.length > 1) {
      pushChannelIssue(issues, 'uartDuplicateRole', channel, PORT_ROLES.UART_DE);
    }
    if (!state.rx.length || !state.tx.length) {
      pushChannelIssue(issues, 'uartPair', channel);
    } else if (state.rx[0].gpio === state.tx[0].gpio) {
      pushChannelIssue(issues, 'uartSamePin', channel);
    }
  }

  return issues;
};
