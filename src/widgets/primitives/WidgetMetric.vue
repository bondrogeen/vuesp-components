<script setup lang="ts">
import { computed } from 'vue';

import VCard from '@/components/ui/card/VCard.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

import type { IWidgetMetricProps } from './types';

const {
  label,
  value,
  unit = '',
  icon = '',
  size = 'md',
  tone = 'default',
} = defineProps<IWidgetMetricProps>();

const valueClass = computed(() => {
  if (size === 'xs') return 'text-base';
  if (size === 'sm') return 'text-lg';
  return 'text-xl';
});
</script>

<template>
  <VCard variant="outline" padding="none" :tone="tone" class="flex h-full flex-col justify-between gap-1 p-2">
    <span class="flex items-center gap-1 text-xs text-gray-dark-25 dark:text-gray-main">
      <VIcon v-if="icon" :name="icon" class="size-3.5 shrink-0" />
      <span class="truncate">{{ label }}</span>
    </span>

    <span class="flex min-w-0 items-baseline gap-1">
      <span class="truncate font-semibold" :class="valueClass" :title="String(value)">{{ value }}</span>
      <span v-if="unit" class="shrink-0 text-xs text-gray-dark-25 dark:text-gray-main">{{ unit }}</span>
    </span>
  </VCard>
</template>
