<script setup lang="ts">
import { useElementSize } from '@vueuse/core';
import { computed, useTemplateRef } from 'vue';

import type { IWidgetGridBreakpoint, IWidgetGridProps } from './types';

const {
  items,
  breakpoints = [
    { w: 520, columns: 1 },
    { w: 820, columns: 2 },
    { w: 1200, columns: 4 },
  ],
  rowHeight = 72,
  gap = 4,
} = defineProps<IWidgetGridProps>();

const root = useTemplateRef<HTMLElement>('root');
const { width } = useElementSize(root);

const sortedBreakpoints = computed(() => [...breakpoints].sort((a, b) => a.w - b.w));

const columns = computed(() => {
  const match = sortedBreakpoints.value.find((item: IWidgetGridBreakpoint) => width.value < item.w);
  return match?.columns ?? sortedBreakpoints.value[sortedBreakpoints.value.length - 1]?.columns ?? 1;
});

const isStacked = computed(() => columns.value === 1);

const gapClass = computed(() => {
  const classes: Record<NonNullable<IWidgetGridProps['gap']>, string> = {
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    6: 'gap-6',
  };

  return classes[gap];
});

const spanFor = (itemWidth?: number): number => {
  if (!itemWidth) return columns.value;
  const span = Math.round((itemWidth * columns.value) / 12);
  return Math.min(columns.value, Math.max(1, span));
};

const itemStyle = (itemWidth?: number, itemHeight?: number) => ({
  '--widget-span': `${spanFor(itemWidth)}`,
  '--widget-row-span': `${Math.max(1, itemHeight ?? 3)}`,
});

const rootStyle = computed(() => ({
  '--widget-columns': `${columns.value}`,
  '--widget-row-height': `${rowHeight}px`,
}));
</script>

<template>
  <div ref="root" class="widget-grid" :class="[gapClass, { 'widget-grid--stacked': isStacked }]" :style="rootStyle">
    <div
      v-for="item of items"
      :key="item.id"
      class="widget-grid__item min-h-0 min-w-0"
      :class="{ 'h-full': !isStacked, 'widget-grid__item--full': isStacked && item.fullWidthOnMobile !== false }"
      :style="itemStyle(item.w, item.h)"
    >
      <component :is="item.component" v-bind="item.props" />
    </div>
  </div>
</template>

