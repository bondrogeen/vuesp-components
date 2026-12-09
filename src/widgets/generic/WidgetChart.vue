<script setup lang="ts">
import { computed } from 'vue';

import { useWidgetI18n } from '../composables/useWidgetI18n';
import WidgetShell from '../core/WidgetShell.vue';
import WidgetSparkline from '../primitives/WidgetSparkline.vue';
import type { IWidgetChartProps } from './types';
import type { IWidgetSettingsEmits } from '../core/types';

defineOptions({ inheritAttrs: false });

const {
  title = '',
  subtitle = '',
  values = [],
  unit = '',
  label = '',
  config = {},
  t,
  editable = false,
} = defineProps<IWidgetChartProps>();

const emit = defineEmits<IWidgetSettingsEmits>();

const translate = useWidgetI18n(t, config.locale);
const shellTitle = computed(() => config.title ?? (title || label || translate('widgets.chart.title')));
const current = computed(() => (values.length ? values[values.length - 1] : null));
const min = computed(() => (values.length ? Math.min(...values) : 0));
const max = computed(() => (values.length ? Math.max(...values) : 0));
</script>

<template>
  <WidgetShell
    :title="shellTitle"
    :subtitle="config.subtitle ?? subtitle"
    icon="chart"
    :variant="config.variant"
    :tone="config.tone"
    :show-header="config.showHeader"
    :editable="editable"
    :settings-label="translate('widgets.common.settings')"
    v-bind="$attrs"
    @settings="emit('settings')"
  >
    <template #default="{ size }">
      <div class="flex h-full flex-col justify-between gap-2">
        <div class="flex items-baseline gap-1">
          <span class="font-semibold" :class="size === 'xs' ? 'text-lg' : 'text-2xl'">
            {{ current ?? translate('widgets.common.noValue') }}
          </span>
          <span v-if="unit" class="text-xs text-gray-dark-25 dark:text-gray-main">{{ unit }}</span>
        </div>

        <WidgetSparkline :values="values" :label="title" />

        <div class="flex justify-between text-xs text-gray-dark-25 dark:text-gray-main">
          <span>{{ min }}</span>
          <span>{{ max }}</span>
        </div>
      </div>
    </template>
  </WidgetShell>
</template>
