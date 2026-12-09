import type { TI18nGet } from '@/plugins/i18n/types';
import type { TButtonColor, TButtonVariant } from '@/components/ui/button/types';

import type { IBlockResolvedMetric } from '@/components/block/data/types';

import type { IWidgetBaseConfig, TWidgetTone } from '../types';
import type { IWidgetSettingsEmits } from '../core/types';

export interface IWidgetInfoItem {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
  icon?: string;
  tone?: TWidgetTone;
}

export interface IWidgetInfoProps {
  title?: string;
  subtitle?: string;
  items?: IWidgetInfoItem[];
  metrics?: IBlockResolvedMetric[];
  config?: IWidgetBaseConfig;
  t?: TI18nGet;
  editable?: boolean;
}

export interface IWidgetButtonProps {
  title?: string;
  subtitle?: string;
  label?: string;
  icon?: string;
  color?: TButtonColor;
  variant?: TButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  config?: IWidgetBaseConfig;
  t?: TI18nGet;
  editable?: boolean;
}

export interface IWidgetButtonEmits extends IWidgetSettingsEmits {
  press: [];
}

export interface IWidgetSwitchProps {
  title?: string;
  subtitle?: string;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  config?: IWidgetBaseConfig;
  t?: TI18nGet;
  editable?: boolean;
}

export interface IWidgetSwitchEmits extends IWidgetSettingsEmits {
  change: [value: boolean];
}

export interface IWidgetChartProps {
  title?: string;
  subtitle?: string;
  values?: number[];
  unit?: string;
  label?: string;
  config?: IWidgetBaseConfig;
  t?: TI18nGet;
  editable?: boolean;
}
