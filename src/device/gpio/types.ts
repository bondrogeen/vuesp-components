import type { IListItem } from '@/types';
import type { IGpioInput, IPort } from '../types';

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
}

export interface IGpioPortRowEmits {
  toggle: [gpio: number];
  value: [port: IPort, value: number];
}

export interface IGpioPortSettingsProps {
  port: IPort;
  t: TTranslate;
}

export interface IGpioPortSettingsEmits {
  mode: [port: IPort, value: number];
  interrupt: [port: IPort, value: number];
  isButton: [port: IPort, value: boolean];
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
