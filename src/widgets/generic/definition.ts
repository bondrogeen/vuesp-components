import type { IBlockBindings, IBlockMetric } from '@/components/block/data/types';

import type { IWidgetDefinition, IWidgetField, IWidgetFieldGroup } from '../types';
import WidgetButton from './WidgetButton.vue';
import WidgetChart from './WidgetChart.vue';
import WidgetInfo from './WidgetInfo.vue';
import WidgetSwitch from './WidgetSwitch.vue';

const groups: IWidgetFieldGroup[] = [
  { id: 'general', labelKey: 'widgets.common.groups.general', icon: 'settings' },
  { id: 'data', labelKey: 'widgets.common.groups.data', icon: 'gauge' },
  { id: 'display', labelKey: 'widgets.common.groups.display', icon: 'eye' },
];

const infoFields: IWidgetField[] = [
  { key: 'title', label: 'Title', labelKey: 'widgets.info.title', plain: true, type: 'string', default: 'Information', group: 'general' },
  { key: 'subtitle', label: 'Subtitle', labelKey: 'widgets.info.subtitle', plain: true, type: 'string', default: '', group: 'general' },
];

const infoMetrics: IBlockMetric[] = [
  { id: 'temperature', label: 'Temperature', value: 'device.temp1 / 10', format: "v + ' °C'", style: { color: 'primary' } },
  { id: 'humidity', label: 'Humidity', value: 'info.humidity', format: "v + ' %'" },
  { id: 'co2', label: 'CO₂', value: 'info.co2', format: "v + ' ppm'" },
  { id: 'power', label: 'Power', value: 'info.power', format: "v + ' kW'", style: { color: 'success' } },
];

const chartFields: IWidgetField[] = [
  { key: 'title', label: 'Title', labelKey: 'widgets.chart.title', plain: true, type: 'string', default: 'Chart', group: 'general' },
  { key: 'subtitle', label: 'Subtitle', labelKey: 'widgets.chart.subtitle', plain: true, type: 'string', default: '', group: 'general' },
  { key: 'values', label: 'Values', labelKey: 'widgets.chart.values', type: 'array', default: [], group: 'data' },
  { key: 'unit', label: 'Unit', labelKey: 'widgets.chart.unit', plain: true, type: 'string', default: '', group: 'display' },
];

const buttonFields: IWidgetField[] = [
  { key: 'title', label: 'Title', labelKey: 'widgets.button.title', plain: true, type: 'string', default: 'Action', group: 'general' },
  { key: 'subtitle', label: 'Subtitle', labelKey: 'widgets.button.subtitle', plain: true, type: 'string', default: '', group: 'general' },
  { key: 'label', label: 'Label', labelKey: 'widgets.button.label', plain: true, type: 'string', default: 'Action', group: 'general' },
  { key: 'icon', label: 'Icon', labelKey: 'widgets.button.icon', plain: true, type: 'string', default: 'bolt', group: 'display' },
  { key: 'disabled', label: 'Disabled', labelKey: 'widgets.button.disabled', plain: true, type: 'boolean', default: false, group: 'display' },
];

const switchFields: IWidgetField[] = [
  { key: 'title', label: 'Title', labelKey: 'widgets.switch.title', plain: true, type: 'string', default: 'Switch', group: 'general' },
  { key: 'subtitle', label: 'Subtitle', labelKey: 'widgets.switch.subtitle', plain: true, type: 'string', default: '', group: 'general' },
  { key: 'label', label: 'Label', labelKey: 'widgets.switch.label', plain: true, type: 'string', default: 'Switch', group: 'general' },
  { key: 'modelValue', label: 'Value', labelKey: 'widgets.switch.value', plain: true, type: 'boolean', default: true, group: 'data', writable: true },
];

const infoDefaults: IBlockBindings = { title: "'Information'", subtitle: "''" };
const chartDefaults: IBlockBindings = { title: "'Chart'", subtitle: "''", values: 'chart.values', unit: "''" };
const buttonDefaults: IBlockBindings = { title: "'Action'", subtitle: "''", label: "'Action'", icon: "'bolt'", disabled: 'false' };
const switchDefaults: IBlockBindings = { title: "'Switch'", subtitle: "''", label: "'Switch'", modelValue: 'true', modelValueSet: '({ value: v })' };

export const infoWidgetDefinition: IWidgetDefinition = {
  id: 'info',
  type: 'info',
  name: 'Information',
  defaultId: 'info',
  icon: 'info',
  labelKey: 'widgets.info.title',
  descriptionKey: 'widgets.info.description',
  defaultSize: { w: 3, h: 2 },
  minSize: { w: 2, h: 2 },
  component: WidgetInfo,
  fields: infoFields,
  defaults: infoDefaults,
  groups,
  metrics: { info: infoMetrics },
};

export const chartWidgetDefinition: IWidgetDefinition = {
  id: 'chart',
  type: 'chart',
  name: 'Chart',
  defaultId: 'chart',
  icon: 'chart',
  labelKey: 'widgets.chart.title',
  descriptionKey: 'widgets.chart.description',
  defaultSize: { w: 3, h: 2 },
  minSize: { w: 2, h: 2 },
  component: WidgetChart,
  fields: chartFields,
  defaults: chartDefaults,
  groups,
};

export const buttonWidgetDefinition: IWidgetDefinition = {
  id: 'button',
  type: 'button',
  name: 'Action',
  defaultId: 'button',
  icon: 'bolt',
  labelKey: 'widgets.button.title',
  descriptionKey: 'widgets.button.description',
  defaultSize: { w: 2, h: 2 },
  minSize: { w: 2, h: 2 },
  component: WidgetButton,
  fields: buttonFields,
  defaults: buttonDefaults,
  groups,
};

export const switchWidgetDefinition: IWidgetDefinition = {
  id: 'switch',
  type: 'switch',
  name: 'Switch',
  defaultId: 'switch',
  icon: 'socket',
  labelKey: 'widgets.switch.title',
  descriptionKey: 'widgets.switch.description',
  defaultSize: { w: 2, h: 2 },
  minSize: { w: 2, h: 2 },
  component: WidgetSwitch,
  fields: switchFields,
  defaults: switchDefaults,
  groups,
};
