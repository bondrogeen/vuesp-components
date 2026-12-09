import type { IBlockConfig, IBlockContext } from '@/components/block/data/types';
import type { TI18nGet } from '@/plugins/i18n/types';

import type { IWidgetActionEvent, IWidgetBaseConfig, IWidgetDefinition, IWidgetPage, TWidgetSizeClass } from '../types';

export interface IWidgetShellProps {
  title?: string;
  subtitle?: string;
  icon?: string;
  pages?: IWidgetPage[];
  variant?: IWidgetBaseConfig['variant'];
  tone?: IWidgetBaseConfig['tone'];
  showHeader?: boolean;
  editable?: boolean;
  size?: TWidgetSizeClass;
  pagerLabel?: string;
  settingsLabel?: string;
}

export interface IWidgetPagerProps {
  pages: IWidgetPage[];
  modelValue: string;
  label?: string;
}

export interface IWidgetPagerEmits {
  'update:modelValue': [value: string];
}

export interface IWidgetSettingsEmits {
  settings: [];
}

export interface IWidgetSettingsProps {
  definition: IWidgetDefinition;
  config: IBlockConfig;
  context: IBlockContext;
  t?: TI18nGet;
  locale?: string;
}

export interface IWidgetSettingsComponentEmits {
  close: [];
  'update:config': [config: IBlockConfig];
}

export interface IWidgetHostProps {
  definition: IWidgetDefinition;
  config: IBlockConfig;
  context: IBlockContext;
  widgetConfig?: Record<string, unknown>;
  t?: TI18nGet;
  locale?: string;
  editable?: boolean;
}

export interface IWidgetHostEmits {
  'update:config': [config: IBlockConfig];
  press: [];
  action: [event: IWidgetActionEvent];
}
