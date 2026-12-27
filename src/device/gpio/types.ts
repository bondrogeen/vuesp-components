import type { IListItem } from '@/types';
import type { IDeviceServicePinMap, IGpioInput, IPort } from '../types';

export type TGpioRole = 'input' | 'output' | 'pwm' | 'adc' | 'dac' | 'onewire' | 'disabled' | 'none';

export type TGpioBadgeColor = 'gray' | 'cyan' | 'green' | 'amber' | 'red';

export type TGpioBadgeVariant = 'soft' | 'outline';

export type TTranslate = (key: string, params?: Record<string, string | number>) => string;

export interface IGpioMenuEntry extends IListItem<number> {
  icon: string;
}

export interface IGpioMode {
  name: string;
  value: number;
  descriptionKey: string;
}

export interface IGpioModeOption extends IListItem<number> {
  descriptionKey?: string;
}

export interface IGpioInterrupt {
  name: string;
  value: number;
}

export interface IGpioRoleStyle {
  bar: string;
  badgeColor: TGpioBadgeColor;
  badgeVariant: TGpioBadgeVariant;
}

export interface IGpioModeBadgesProps {
  port: IPort;
  compact?: boolean;
  pinMap?: IDeviceServicePinMap;
  t: TTranslate;
}

export interface IGpioPortValueProps {
  port: IPort;
  t: TTranslate;
}

export interface IGpioPortValueEmits {
  value: [port: IPort, value: number];
}

export interface IGpioPortRowProps {
  port: IPort;
  isExpanded?: boolean;
  panelId?: string;
  t: TTranslate;
  pinMap?: IDeviceServicePinMap;
}

export interface IGpioPortRowEmits {
  toggle: [gpio: number];
  value: [port: IPort, value: number];
}

export interface IGpioPortSettingsProps {
  port: IPort;
  t: TTranslate;
  modeItems?: IGpioModeOption[];
  modeLabel?: string;
  pinMap?: IDeviceServicePinMap;
}

export interface IGpioPortSettingsEmits {
  mode: [port: IPort, value: number];
  interrupt: [port: IPort, value: number];
  isButton: [port: IPort, value: boolean];
  debounce: [port: IPort, value: boolean];
}

export interface IGpioInputRowProps {
  input: IGpioInput;
  isExpanded?: boolean;
  panelId?: string;
  t: TTranslate;
}

export interface IGpioInputRowEmits {
  toggle: [index: number];
}

export interface IGpioInputSettingsProps {
  input: IGpioInput;
  t: TTranslate;
}

export interface IGpioInputSettingsEmits {
  isButton: [input: IGpioInput, value: boolean];
}

export interface IGpioUartAssignment {
  channel: number;
  rxPin: number | null;
  txPin: number | null;
  dePin: number | null;
}

export interface IGpioUartChannel extends IGpioUartAssignment {
  key: number;
}

export interface IGpioUartChannelView extends IGpioUartChannel {
  channelName: string;
  controllerItems: IListItem<number>[];
  rxItems: IListItem<number>[];
  txItems: IListItem<number>[];
  deItems: IListItem<number>[];
  errors: string[];
}

export interface IGpioServiceValidation {
  i2c: string[];
  uart: Record<number, string[]>;
  all: string[];
}

export interface IGpioServiceI2cProps {
  t: TTranslate;
  sda: number | null;
  scl: number | null;
  sdaItems: IListItem<number>[];
  sclItems: IListItem<number>[];
  errors: string[];
}

export interface IGpioServiceI2cEmits {
  sda: [value: number];
  scl: [value: number];
  reset: [];
}

export interface IGpioServiceUartProps {
  t: TTranslate;
  rows: IGpioUartChannelView[];
  canAdd: boolean;
  emptyHint: string;
}

export interface IGpioServiceUartEmits {
  add: [];
  remove: [key: number];
  channel: [key: number, value: number];
  rx: [key: number, value: number];
  tx: [key: number, value: number];
  de: [key: number, value: number];
}

export interface IGpioServicePinsProps {
  ports: IPort[];
  pinMap?: IDeviceServicePinMap;
  t: TTranslate;
}

export interface IGpioPortListRow {
  kind: 'port';
  gpio: number;
  port: IPort;
  modeItems: IGpioModeOption[];
  modeLabel: string;
}

export interface IGpioFixedListRow {
  kind: 'fixed';
  gpio: number;
  label: string;
}

export type TGpioListRow = IGpioPortListRow | IGpioFixedListRow;
