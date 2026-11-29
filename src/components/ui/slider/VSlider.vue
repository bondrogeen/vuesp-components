<template>
  <div class="w-full" :class="{ 'opacity-40': disabled }">
    <div v-if="label || showValue" class="mb-1.5 flex items-center justify-between gap-3">
      <label v-if="label" :for="sliderId" class="text-sm font-medium text-gray-dark-30 dark:text-white">{{ label }}</label>
      <span v-if="showValue" class="text-xs font-medium tabular-nums text-gray-dark-25 dark:text-gray-main">{{ displayValue }}</span>
    </div>

    <input
      :id="sliderId"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="value"
      :disabled="disabled"
      :aria-label="label || 'Значение'"
      :aria-valuetext="ariaValueText"
      class="w-full cursor-pointer accent-cyan-main disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60"
      :class="sizeClasses[size]"
      @input="onInput"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';

import type { IVSliderProps, IVSliderEmits } from '@/components/ui/slider/types';

const { modelValue, min = 0, max = 100, step = 1, label = '', disabled = false, size = 'md', showValue = true } = defineProps<IVSliderProps>();

const emit = defineEmits<IVSliderEmits>();

const sliderId = useId();

const clamp = (value: number) => Math.min(max, Math.max(min, value));

const value = computed(() => clamp(Number(modelValue) || 0));

const displayValue = computed(() => String(value.value));

const ariaValueText = computed(() => (label ? `${label}: ${value.value}` : displayValue.value));

const sizeClasses = {
  sm: 'h-4',
  md: 'h-5',
};

const onInput = (event: Event) => {
  const next = clamp(Number((event.target as HTMLInputElement).value));

  if (!Number.isFinite(next) || next === modelValue) return;

  emit('update:modelValue', next);
};
</script>
