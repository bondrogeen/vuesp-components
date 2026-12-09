export { useWidgetI18n } from './composables/useWidgetI18n';
export { useWidgetSize } from './composables/useWidgetSize';

export { default as WidgetHost } from './core/WidgetHost.vue';
export { default as WidgetSettings } from './core/WidgetSettings.vue';
export { default as WidgetShell } from './core/WidgetShell.vue';
export { default as WidgetPager } from './core/WidgetPager.vue';

export { default as WidgetGauge } from './primitives/WidgetGauge.vue';
export { default as WidgetMetric } from './primitives/WidgetMetric.vue';
export { default as WidgetSparkline } from './primitives/WidgetSparkline.vue';
export { default as WidgetStatus } from './primitives/WidgetStatus.vue';

export { default as WidgetGrid } from './grid/WidgetGrid.vue';

export { default as WidgetButton } from './generic/WidgetButton.vue';
export { default as WidgetChart } from './generic/WidgetChart.vue';
export { default as WidgetInfo } from './generic/WidgetInfo.vue';
export { default as WidgetSwitch } from './generic/WidgetSwitch.vue';

export { default as WidgetBms } from './devices/bms/WidgetBms.vue';
export { emptyBmsView, toBmsView } from './devices/bms/adapter';
export { BMS_PROTECTION_FLAGS } from './devices/bms/constants';
export { bmsWidgetDefinition } from './devices/bms/definition';
export { buttonWidgetDefinition, chartWidgetDefinition, infoWidgetDefinition, switchWidgetDefinition } from './generic/definition';

export type { IWidgetPagerEmits, IWidgetPagerProps, IWidgetShellProps } from './core/types';
export type { IWidgetGridBreakpoint, IWidgetGridItem, IWidgetGridProps } from './grid/types';
export type {
  IWidgetButtonEmits,
  IWidgetButtonProps,
  IWidgetChartProps,
  IWidgetInfoItem,
  IWidgetInfoProps,
  IWidgetSwitchEmits,
  IWidgetSwitchProps,
} from './generic/types';
export type {
  IWidgetGaugeProps,
  IWidgetMetricProps,
  IWidgetSparklineProps,
  IWidgetStatusProps,
  TWidgetStatusTone,
} from './primitives/types';
export type { IBmsProtectionFlag, IBmsSource, IBmsView, IBmsWidgetConfig, IBmsWidgetProps, TBmsPage } from './devices/bms/types';
export type {
  IWidgetActionEvent,
  IWidgetBaseConfig,
  IWidgetField,
  IWidgetFieldGroup,
  IWidgetDefinition,
  IWidgetPage,
  IWidgetSize,
  TWidgetAction,
  TWidgetSizeClass,
  TWidgetSurface,
  TWidgetTone,
} from './types';
