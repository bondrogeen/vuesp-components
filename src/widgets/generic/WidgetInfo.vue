<script setup lang="ts">
import { computed } from 'vue';

import { useWidgetI18n } from '../composables/useWidgetI18n';
import WidgetShell from '../core/WidgetShell.vue';
import WidgetMetric from '../primitives/WidgetMetric.vue';
import WidgetStatus from '../primitives/WidgetStatus.vue';
import type { TWidgetTone } from '../types';
import type { IWidgetInfoProps } from './types';
import type { IWidgetSettingsEmits } from '../core/types';

defineOptions({ inheritAttrs: false });

const { title = '', subtitle = '', items = [], metrics = [], config = {}, t, editable = false } = defineProps<IWidgetInfoProps>();

const emit = defineEmits<IWidgetSettingsEmits>();

const translate = useWidgetI18n(t, config.locale);

const shellTitle = computed(() => config.title ?? (title || translate('widgets.info.title')));
const count = computed(() => metrics.length || items.length);
const gridClass = computed(() => (count.value === 1 ? 'grid-cols-1' : 'grid-cols-2'));

const toneFor = (color: string): TWidgetTone => {
  const tones: Record<string, TWidgetTone> = {
    primary: 'info',
    success: 'success',
    warning: 'warning',
    danger: 'danger',
    muted: 'default',
    default: 'default',
  };

  return tones[color] ?? 'default';
};
</script>

<template>
  <WidgetShell
    :title="shellTitle"
    :subtitle="config.subtitle ?? subtitle"
    icon="info"
    :variant="config.variant"
    :tone="config.tone"
    :show-header="config.showHeader"
    :editable="editable"
    :settings-label="translate('widgets.common.settings')"
    v-bind="$attrs"
    @settings="emit('settings')"
  >
    <template #default="{ size }">
      <div v-if="metrics.length" class="grid gap-2" :class="gridClass">
        <WidgetMetric
          v-for="metric of metrics"
          :key="metric.id"
          :label="metric.label"
          :value="metric.value"
          :tone="toneFor(metric.style.color)"
          :size="size"
        />
      </div>

      <div v-else-if="items.length" class="grid gap-2" :class="gridClass">
        <WidgetMetric
          v-for="item of items"
          :key="item.id"
          :label="item.label"
          :value="item.value"
          :unit="item.unit"
          :icon="item.icon"
          :tone="item.tone"
          :size="size"
        />
      </div>

      <div v-else class="flex h-full items-center justify-center">
        <WidgetStatus :label="translate('widgets.common.noData')" tone="neutral" :size="size === 'xs' ? 'sm' : 'md'" />
      </div>
    </template>
  </WidgetShell>
</template>
