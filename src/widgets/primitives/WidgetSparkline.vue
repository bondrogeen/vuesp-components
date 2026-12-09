<script setup lang="ts">
import { computed } from 'vue';

import type { TWidgetTone } from '../types';
import type { IWidgetSparklineProps } from './types';

const {
  values,
  min,
  max,
  tone = 'default',
  label = '',
} = defineProps<IWidgetSparklineProps>();

const points = computed(() => {
  if (values.length < 2) return '';

  const low = min ?? Math.min(...values);
  const high = max ?? Math.max(...values);
  const range = high - low || 1;

  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 100 - ((value - low) / range) * 100;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
});

const areaPath = computed(() => (points.value ? `M0,100 L${points.value} L100,100 Z` : ''));

const toneClass = computed(() => {
  const colors: Record<TWidgetTone, string> = {
    default: 'text-cyan-main',
    info: 'text-blue-main',
    success: 'text-green-main',
    warning: 'text-amber-main',
    danger: 'text-red-main',
    accent: 'text-violet-main',
  };

  return colors[tone];
});

const ariaLabel = computed(() => {
  if (!values.length) return label;
  const low = min ?? Math.min(...values);
  const high = max ?? Math.max(...values);
  return `${label}: ${low} … ${high}, ${values.length}`;
});
</script>

<template>
  <svg
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    class="h-10 w-full"
    role="img"
    :aria-label="ariaLabel"
  >
    <path v-if="areaPath" :d="areaPath" class="fill-current opacity-10" :class="toneClass" />
    <polyline
      v-if="points"
      :points="points"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      vector-effect="non-scaling-stroke"
      class="stroke-current"
      :class="toneClass"
    />
  </svg>
</template>
