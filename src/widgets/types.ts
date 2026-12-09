import type { Component } from 'vue';

import type { IBlockBindings, IBlockField, IBlockMetric, TBlockMetricGroup } from '@/components/block/data/types';

export interface IWidgetSize {
  w: number;
  h: number;
}

export type TWidgetSizeClass = 'xs' | 'sm' | 'md' | 'lg';

export interface IWidgetPage {
  id: string;
  label: string;
  icon?: string;
}

export interface IWidgetField extends IBlockField {
  labelKey?: string;
  group?: string;
  writable?: boolean;
}

export interface IWidgetFieldGroup {
  id: string;
  labelKey: string;
  icon?: string;
}

export interface IWidgetActionEvent {
  field: string;
  value: unknown;
  command: unknown;
}

export interface IWidgetDefinition {
  id: string;
  type: string;
  name: string;
  defaultId?: string;
  icon: string;
  labelKey: string;
  descriptionKey?: string;
  defaultSize: IWidgetSize;
  minSize: IWidgetSize;
  component: Component;
  fields: IWidgetField[];
  defaults?: IBlockBindings;
  groups?: IWidgetFieldGroup[];
  metrics?: Partial<Record<TBlockMetricGroup, IBlockMetric[]>>;
  metricArgs?: Partial<Record<TBlockMetricGroup, string[]>>;
}

export type TWidgetAction =
  | { kind: 'set'; target: string; value: unknown }
  | { kind: 'press'; target: string }
  | { kind: 'select'; target: string; value: string };

export type TWidgetTone = 'default' | 'info' | 'success' | 'warning' | 'danger' | 'accent';

export type TWidgetSurface = 'glass' | 'solid' | 'outline';

export interface IWidgetBaseConfig {
  title?: string;
  subtitle?: string;
  variant?: TWidgetSurface;
  tone?: TWidgetTone;
  showHeader?: boolean;
  locale?: string;
}
