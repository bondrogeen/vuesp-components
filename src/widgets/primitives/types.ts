import type { TWidgetSizeClass, TWidgetTone } from '../types';

export type TWidgetStatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface IWidgetMetricProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: string;
  size?: TWidgetSizeClass;
  tone?: TWidgetTone;
}

export interface IWidgetGaugeProps {
  value: number;
  label?: string;
  unit?: string;
  text?: string;
  size?: TWidgetSizeClass;
  tone?: TWidgetTone;
}

export interface IWidgetSparklineProps {
  values: number[];
  min?: number;
  max?: number;
  tone?: TWidgetTone;
  label?: string;
}

export interface IWidgetStatusProps {
  label: string;
  tone?: TWidgetStatusTone;
  icon?: string;
  size?: 'sm' | 'md';
}
