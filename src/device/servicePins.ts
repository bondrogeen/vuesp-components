import {
  getAssignedUartChannels,
  findUartChannel,
  isUartChannelBusy,
  PORT_OWNERS,
  PORT_ROLES,
  isI2cPortRole,
  isUartPortRole,
} from '@/helpers';
import type { IUartChannel } from '@/helpers';
import type {
  IDeviceServicePinMap,
  IPort,
  IServiceI2cPins,
  IServiceUartPins,
} from './types';
import type { IGpioUartAssignment, TTranslate } from './gpio/types';

export { PORT_OWNERS, PORT_ROLES };

export const UART_ROLE_CAPABILITIES: Record<number, string> = {
  [PORT_ROLES.UART_RX]: 'uart_rx',
  [PORT_ROLES.UART_TX]: 'uart_tx',
  [PORT_ROLES.UART_DE]: 'output',
  [PORT_ROLES.I2C_SDA]: 'i2c_sda',
  [PORT_ROLES.I2C_SCL]: 'i2c_scl',
};

export const isUartRole = (role: number): boolean => isUartPortRole(role);

export const isI2cRole = (role: number): boolean => isI2cPortRole(role);

export const isFreePort = (port: IPort): boolean =>
  port.role === PORT_ROLES.GPIO && port.owner === PORT_OWNERS.FREE;

export const isServicePort = (port: IPort): boolean => !isFreePort(port);

export const isUsbBridgePort = (port: IPort): boolean => port.owner === PORT_OWNERS.USB_BRIDGE;

export const getRoleCapability = (role: number): string | null => UART_ROLE_CAPABILITIES[role] ?? null;

export const getPinInfo = (pinMap: IDeviceServicePinMap | undefined, gpio: number) =>
  pinMap?.pins.find((pin) => pin.gpio === gpio);

export const pinSupportsCapability = (
  pinMap: IDeviceServicePinMap | undefined,
  gpio: number,
  capability: string,
): boolean => {
  const pin = getPinInfo(pinMap, gpio);
  return Boolean(pin && !pin.reserved && pin.capabilities.includes(capability));
};

export const getUartName = (pinMap: IDeviceServicePinMap | undefined, channel: number): string =>
  pinMap?.uarts.find((uart) => uart.id === channel)?.name ?? `UART${channel}`;

export const getUsableUarts = (pinMap: IDeviceServicePinMap | undefined) =>
  (pinMap?.uarts ?? []).filter((uart) => !uart.system && uart.rx && uart.tx && !uart.txOnly);

export const getServiceUartChannels = (ports: readonly IPort[]): IUartChannel[] =>
  getAssignedUartChannels(ports);

export const isServiceUartChannelBusy = (
  channel: number,
  occupiedChannel: number | null | undefined,
): boolean => isUartChannelBusy(channel, occupiedChannel);

export const resolveServiceI2c = (ports: readonly IPort[]): IServiceI2cPins => {
  let sda: number | null = null;
  let scl: number | null = null;

  for (const port of ports) {
    if (port.owner !== PORT_OWNERS.I2C) continue;
    if (port.role === PORT_ROLES.I2C_SDA) sda = port.gpio;
    else if (port.role === PORT_ROLES.I2C_SCL) scl = port.gpio;
  }

  return {
    sda,
    scl,
    isConfigured: sda !== null && scl !== null && sda !== scl,
  };
};

export const resolveServiceUart = (ports: readonly IPort[], channel: number): IServiceUartPins => {
  const found = findUartChannel(ports, channel);

  return {
    channel: channel > 0 ? channel : null,
    rxPin: found?.rxPin ?? null,
    txPin: found?.txPin ?? null,
    dePin: found?.dePin ?? null,
    isConfigured: Boolean(found),
  };
};

export const readUartAssignments = (ports: readonly IPort[]): IGpioUartAssignment[] => {
  const map = new Map<number, IGpioUartAssignment>();

  for (const port of ports) {
    if (port.owner !== PORT_OWNERS.FREE || !isUartRole(port.role)) continue;
    if (port.channel === 0) continue;

    let row = map.get(port.channel);
    if (!row) {
      row = { channel: port.channel, rxPin: null, txPin: null, dePin: null };
      map.set(port.channel, row);
    }

    if (port.role === PORT_ROLES.UART_RX) row.rxPin = port.gpio;
    else if (port.role === PORT_ROLES.UART_TX) row.txPin = port.gpio;
    else row.dePin = port.gpio;
  }

  return [...map.values()].sort((a, b) => a.channel - b.channel);
};

const OWNER_LABEL_KEYS: Record<number, string> = {
  [PORT_OWNERS.FREE]: 'gpio.serviceUi.owner.free',
  [PORT_OWNERS.USB_BRIDGE]: 'gpio.serviceUi.owner.usbBridge',
  [PORT_OWNERS.I2C]: 'gpio.serviceUi.owner.i2c',
};

export const getOwnerLabelKey = (owner: number): string =>
  OWNER_LABEL_KEYS[owner] ?? 'gpio.serviceUi.owner.free';

export const getOwnerLabel = (owner: number, t: TTranslate): string => t(getOwnerLabelKey(owner));

const ROLE_LABEL_KEYS: Record<number, string> = {
  [PORT_ROLES.UART_RX]: 'gpio.serviceUi.pin.uartRx',
  [PORT_ROLES.UART_TX]: 'gpio.serviceUi.pin.uartTx',
  [PORT_ROLES.UART_DE]: 'gpio.serviceUi.pin.uartDe',
  [PORT_ROLES.I2C_SDA]: 'gpio.serviceUi.pin.i2cSda',
  [PORT_ROLES.I2C_SCL]: 'gpio.serviceUi.pin.i2cScl',
};

export const getRoleLabel = (role: number, t: TTranslate): string => {
  const key = ROLE_LABEL_KEYS[role];
  return key ? t(key) : '';
};

export const getServicePinLabel = (
  port: IPort,
  pinMap: IDeviceServicePinMap | undefined,
  t: TTranslate,
): string => {
  if (port.owner === PORT_OWNERS.USB_BRIDGE && port.role === PORT_ROLES.GPIO) {
    return t('gpio.serviceUi.owner.usbBridge');
  }

  const key = ROLE_LABEL_KEYS[port.role];
  if (!key) return t(getOwnerLabelKey(port.owner));

  if (!isUartRole(port.role)) return t(key);

  const uart = getUartName(pinMap, port.channel);
  const label = `${uart} ${t(key)}`;
  return port.owner === PORT_OWNERS.USB_BRIDGE ? `${t('gpio.serviceUi.owner.usbBridge')} · ${label}` : label;
};

export type TServicePinColor = 'gray' | 'cyan' | 'green' | 'amber' | 'red';

export const getServicePinColor = (port: IPort): TServicePinColor => {
  if (port.owner === PORT_OWNERS.USB_BRIDGE) return 'gray';
  if (port.owner === PORT_OWNERS.I2C || isI2cRole(port.role)) return 'cyan';
  if (isUartRole(port.role)) return 'green';
  return 'gray';
};
