<script setup lang="ts">
import { computed } from 'vue';

import VCard from '@/components/ui/card/VCard.vue';

import { useWidgetI18n } from '../../composables/useWidgetI18n';
import WidgetShell from '../../core/WidgetShell.vue';
import WidgetGauge from '../../primitives/WidgetGauge.vue';
import WidgetMetric from '../../primitives/WidgetMetric.vue';
import WidgetStatus from '../../primitives/WidgetStatus.vue';
import type { TWidgetStatusTone } from '../../primitives/types';
import { BMS_PROTECTION_FLAGS } from './constants';
import type { IBmsPageMeta, TBmsStatus } from './meta';
import type { IWidgetSettingsEmits } from '../../core/types';
import type { IBmsView, IBmsWidgetProps, TBmsPage } from './types';

defineOptions({ inheritAttrs: false });

const {
  title = '',
  subtitle = '',
  online,
  voltage = 0,
  voltageText = '',
  current = 0,
  currentText = '',
  soc = 0,
  socText = '',
  capacity = 0,
  capacityText = '',
  fullCapacity = 0,
  fullCapacityText = '',
  power,
  powerText = '',
  cycles = 0,
  cells = [],
  cellsText = [],
  temperatures = [],
  temperaturesText = [],
  chargeMosfet = false,
  dischargeMosfet = false,
  protections: protectionList = [],
  protectionStatus = 0,
  version = '',
  serial = '',
  updatedAt = 0,
  cellRangeMin = 2500,
  cellRangeMax = 3650,
  showTemperatures = true,
  showProtections = true,
  showMosfets = true,
  showCells = true,
  config = {},
  t,
  editable = false,
} = defineProps<IBmsWidgetProps>();

const emit = defineEmits<IWidgetSettingsEmits>();

const data = computed<IBmsView>(() => ({
  online,
  voltage,
  current,
  soc,
  capacity,
  fullCapacity,
  cycles,
  cells,
  temperatures,
  chargeMosfet,
  dischargeMosfet,
  protections: protectionList,
  protectionStatus,
  version,
  serial,
  updatedAt,
}));

const translate = useWidgetI18n(t, config.locale);
const label = (key: string) => config.labels?.[key] ?? translate(key);

const PAGE_META: Record<TBmsPage, IBmsPageMeta> = {
  summary: { icon: 'gauge', key: 'widgets.bms.summary' },
  cells: { icon: 'battery', key: 'widgets.bms.cellsPage' },
  info: { icon: 'info', key: 'widgets.bms.infoPage' },
};

const pages = computed(() => {
  const defaults: TBmsPage[] = ['summary', 'cells', 'info'];
  const requested = config.pages ?? defaults;

  return requested
    .filter((page) => (page === 'cells' ? showCells : true))
    .map((page) => ({ id: page, label: label(PAGE_META[page].key), icon: PAGE_META[page].icon }));
});

const voltageV = computed(() => voltage / 1000);
const currentA = computed(() => current / 100);
const powerW = computed(() => voltageV.value * currentA.value);
const powerValue = computed(() => power ?? powerW.value);
const capacityAh = computed(() => capacity / 100);
const fullCapacityAh = computed(() => fullCapacity / 100);

const voltageDisplay = computed(() => voltageText || voltageV.value.toFixed(2));
const currentDisplay = computed(() => currentText || currentA.value.toFixed(2));
const capacityDisplay = computed(() => capacityText || capacityAh.value.toFixed(1));
const fullCapacityDisplay = computed(() => fullCapacityText || fullCapacityAh.value.toFixed(1));
const powerDisplay = computed(() => powerText || String(Math.round(powerValue.value)));

const status = computed<TBmsStatus>(() => {
  if (online === false) return 'offline';
  if (currentA.value > 0) return 'charge';
  if (currentA.value < 0) return 'discharge';
  return 'idle';
});

const statusTone = computed<TWidgetStatusTone>(() => {
  if (status.value === 'charge') return 'success';
  if (status.value === 'discharge') return 'info';
  if (status.value === 'offline') return 'danger';
  return 'neutral';
});

const statusIcon = computed(() => {
  if (status.value === 'charge') return 'bolt';
  if (status.value === 'discharge') return 'battery';
  if (status.value === 'offline') return 'close';
  return 'check';
});

const statusLabel = computed(() => label(`widgets.bms.${status.value}`));

const timeLabel = computed(() => {
  const power = Math.abs(currentA.value);
  if (!power) return label('widgets.common.noValue');

  const remaining = status.value === 'charge' ? fullCapacityAh.value - capacityAh.value : capacityAh.value;
  const hours = Math.max(0, remaining) / power;
  return formatDuration(hours);
});

const timeKey = computed(() => (status.value === 'charge' ? 'widgets.bms.timeToFull' : 'widgets.bms.timeToEmpty'));

const high = computed(() => (cells.length ? Math.max(...cells) : 0));
const low = computed(() => (cells.length ? Math.min(...cells) : 0));
const delta = computed(() => high.value - low.value);

const cellRange = computed<[number, number]>(() => config.cellRange ?? [cellRangeMin, cellRangeMax]);

const cellLevel = (millivolts: number): number => {
  const [min, max] = cellRange.value;
  const range = max - min || 1;
  return Math.min(100, Math.max(0, ((millivolts - min) / range) * 100));
};

const protections = computed(() => {
  if (protectionList.length) return protectionList;

  const flags = config.protectionFlags ?? BMS_PROTECTION_FLAGS;
  if (!protectionStatus || !flags.length) return [];

  return flags
    .filter((flag) => protectionStatus & flag.mask)
    .map((flag) => flag.label ?? (flag.labelKey ? label(flag.labelKey) : ''))
    .filter(Boolean);
});

const hasData = computed(() => Boolean(voltage || soc || cells.some((cell) => cell > 0)));

const formatDuration = (hours: number): string => {
  if (!Number.isFinite(hours) || hours <= 0) return label('widgets.common.noValue');

  const totalMinutes = Math.round(hours * 60);
  const fullHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return fullHours ? `${fullHours} h ${minutes} m` : `${minutes} m`;
};

const formatTemp = (value: number): string => (value / 10).toFixed(1);
const formatCell = (value: number): string => (value / 1000).toFixed(3);

const cellText = (index: number, value: number): string => cellsText[index] || formatCell(value);
const tempText = (index: number, value: number): string => temperaturesText[index] || formatTemp(value);
</script>

<template>
  <WidgetShell
    :title="config.title ?? (title || label('widgets.bms.title'))"
    :subtitle="config.subtitle ?? (subtitle || label('widgets.bms.subtitle'))"
    icon="battery"
    :pages="pages"
    :variant="config.variant"
    :tone="config.tone"
    :show-header="config.showHeader"
    :pager-label="label('widgets.common.pages')"
    :editable="editable"
    :settings-label="label('widgets.common.settings')"
    v-bind="$attrs"
    @settings="emit('settings')"
  >
    <template #default="{ page, size }">
      <div v-if="!hasData" class="flex h-full items-center justify-center">
        <WidgetStatus :label="label('widgets.bms.noData')" tone="neutral" icon="battery" :size="size === 'xs' ? 'sm' : 'md'" />
      </div>

      <div v-else-if="page === 'summary'" class="flex h-full flex-col gap-3">
        <div class="flex items-center gap-3">
          <WidgetGauge :value="soc" :text="socText || undefined" :label="label('widgets.bms.soc')" :size="size" />

          <div class="min-w-0 flex-1">
            <WidgetStatus
              :label="statusLabel"
              :tone="statusTone"
              :icon="statusIcon"
              :size="size === 'xs' ? 'sm' : 'md'"
            />

            <p class="mt-2 text-sm">
              <span class="font-semibold">{{ capacityDisplay }}</span>
              <span class="text-gray-dark-25 dark:text-gray-main">
                / {{ fullCapacityDisplay }} Ah
              </span>
            </p>

            <p v-if="size !== 'xs'" class="mt-1 text-xs text-gray-dark-25 dark:text-gray-main">
              {{ label(timeKey) }}: {{ timeLabel }}
            </p>

            <p v-if="size !== 'xs' && data.cycles" class="mt-1 text-xs text-gray-dark-25 dark:text-gray-main">
              {{ label('widgets.bms.cycles') }}: {{ data.cycles }}
            </p>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <WidgetMetric
            :label="label('widgets.bms.voltage')"
            :value="voltageDisplay"
            unit="V"
            icon="bolt"
            :size="size"
          />
          <WidgetMetric
            :label="label('widgets.bms.current')"
            :value="currentDisplay"
            unit="A"
            icon="gauge"
            :size="size"
          />
          <WidgetMetric
            :label="label('widgets.bms.power')"
            :value="powerDisplay"
            unit="W"
            icon="solar-panel"
            :size="size"
          />
        </div>

        <div v-if="size === 'lg' && showTemperatures && temperatures.length" class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <WidgetMetric
            v-for="(temperature, index) of temperatures"
            :key="index"
            :label="`${label('widgets.bms.temperature')} ${index + 1}`"
            :value="tempText(index, temperature)"
            unit="°C"
            :size="size"
          />
        </div>
      </div>

      <div v-else-if="page === 'cells'" class="flex h-full flex-col gap-3">
        <div class="grid grid-cols-3 gap-2">
          <WidgetMetric :label="label('widgets.bms.high')" :value="formatCell(high)" unit="V" :size="size" />
          <WidgetMetric :label="label('widgets.bms.low')" :value="formatCell(low)" unit="V" :size="size" />
          <WidgetMetric :label="label('widgets.bms.delta')" :value="formatCell(delta)" unit="V" :size="size" />
        </div>

        <div v-if="cells.length" class="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          <VCard
            v-for="(cell, index) of cells"
            :key="index"
            variant="outline"
            padding="none"
            class="p-2"
            :class="{ 'ring-1 ring-cyan-main/40': cells.length > 1 && (cell === low || cell === high) }"
          >
            <div class="flex items-center justify-between gap-1 text-xs">
              <span class="text-gray-dark-25 dark:text-gray-main">#{{ index + 1 }}</span>
              <span class="font-semibold">{{ cellText(index, cell) }} V</span>
            </div>

            <div class="mt-2 h-1 overflow-hidden rounded-full bg-gray-light-10 dark:bg-gray-dark-30">
              <div class="h-full rounded-full bg-cyan-main" :style="{ width: `${cellLevel(cell)}%` }" />
            </div>
          </VCard>
        </div>

        <div v-if="showTemperatures && temperatures.length" class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <WidgetMetric
            v-for="(temperature, index) of temperatures"
            :key="index"
            :label="`${label('widgets.bms.temperature')} ${index + 1}`"
            :value="tempText(index, temperature)"
            unit="°C"
            :size="size"
          />
        </div>
      </div>

      <div v-else class="flex h-full flex-col gap-3">
        <div class="grid grid-cols-2 gap-2">
          <WidgetMetric
            :label="label('widgets.bms.voltage')"
            :value="voltageDisplay"
            unit="V"
            :size="size"
          />
          <WidgetMetric
            :label="label('widgets.bms.current')"
            :value="currentDisplay"
            unit="A"
            :size="size"
          />
        </div>

        <div v-if="showMosfets" class="flex flex-wrap gap-2">
          <WidgetStatus
            :label="label('widgets.bms.chargeMosfet')"
            :tone="data.chargeMosfet ? 'success' : 'neutral'"
            icon="bolt"
            :size="size === 'xs' ? 'sm' : 'md'"
          />
          <WidgetStatus
            :label="label('widgets.bms.dischargeMosfet')"
            :tone="data.dischargeMosfet ? 'success' : 'neutral'"
            icon="battery"
            :size="size === 'xs' ? 'sm' : 'md'"
          />
        </div>

        <div v-if="showProtections">
          <p class="text-xs uppercase text-gray-dark-25 dark:text-gray-main">
            {{ label('widgets.bms.protections') }}
          </p>

          <ul v-if="protections.length" class="mt-2 space-y-1">
            <li v-for="item of protections" :key="item" class="text-xs text-red-main">{{ item }}</li>
          </ul>
          <p v-else class="mt-2 text-xs text-gray-dark-25 dark:text-gray-main">
            {{ label('widgets.bms.noProtections') }}
          </p>
        </div>

        <dl class="mt-auto grid grid-cols-1 gap-1 text-xs">
          <div v-if="data.version" class="flex justify-between gap-2">
            <dt class="text-gray-dark-25 dark:text-gray-main">{{ label('widgets.common.version') }}</dt>
            <dd class="truncate font-medium">{{ data.version }}</dd>
          </div>
          <div v-if="data.serial" class="flex justify-between gap-2">
            <dt class="text-gray-dark-25 dark:text-gray-main">{{ label('widgets.common.serial') }}</dt>
            <dd class="truncate font-medium">{{ data.serial }}</dd>
          </div>
        </dl>
      </div>
    </template>
  </WidgetShell>
</template>
