<script setup lang="ts">
import { computed } from 'vue';

import type { TWidgetTone } from '../types';
import type { IWidgetGaugeProps } from './types';

const {
  value,
  label = '',
  unit = '%',
  text = '',
  size = 'md',
  tone = 'default',
} = defineProps<IWidgetGaugeProps>();

const clamped = computed(() => Math.min(100, Math.max(0, value)));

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

const sizeClass = computed(() => {
  if (size === 'xs') return 'size-14';
  if (size === 'sm') return 'size-18';
  return 'size-22';
});

const textClass = computed(() => {
  if (size === 'xs') return 'text-sm';
  if (size === 'sm') return 'text-lg';
  return 'text-xl';
});

const ariaLabel = computed(() => `${label || unit}: ${Math.round(clamped.value)}${unit}`);
</script>

<template>
  <div class="relative inline-flex shrink-0 items-center justify-center" :class="sizeClass">
    <svg viewBox="0 0 36 36" class="size-full" role="img" :aria-label="ariaLabel">
      <circle
        cx="18"
        cy="18"
        r="15.9155"
        fill="none"
        stroke-width="3"
        class="stroke-current text-gray-light-10 dark:text-gray-dark-30"
      />
      <circle
        cx="18"
        cy="18"
        r="15.9155"
        fill="none"
        stroke-width="3"
        stroke-linecap="round"
        pathLength="100"
        :stroke-dasharray="`${clamped} 100`"
        class="stroke-current transition-all duration-500"
        :class="toneClass"
      />
    </svg>

    <span class="absolute inset-0 flex flex-col items-center justify-center leading-none">
      <span class="font-bold" :class="textClass">{{ text || Math.round(clamped) }}</span>
      <span class="text-xs text-gray-dark-25 dark:text-gray-main">{{ unit }}</span>
    </span>
  </div>
</template>
