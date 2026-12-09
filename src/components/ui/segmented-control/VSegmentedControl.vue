<template>
  <div ref="root" role="tablist" aria-orientation="horizontal" class="inline-flex gap-1 rounded-lg bg-white/5 p-1">
    <button
      v-for="(item, index) in items"
      :key="item.value"
      type="button"
      role="tab"
      :aria-selected="item.value === modelValue ? 'true' : 'false'"
      :aria-label="item.title"
      :title="item.title"
      :tabindex="index === focusableIndex ? 0 : -1"
      :disabled="item.disabled"
      class="rounded-md font-medium transition-colors not-disabled:cursor-pointer disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60"
      :class="[sizeClasses[size], item.value === modelValue ? 'bg-white text-gray-dark-40 shadow-sm dark:bg-night-light-10 dark:text-white' : 'text-gray-dark-25 hover:text-gray-dark-40 dark:text-white/60 dark:hover:text-white']"
      @click="selectItem(item)"
      @keydown="onKeydown($event, index)"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';

import type { IVSegmentedControlProps, IVSegmentedControlEmits, ISegmentedControlItem } from '@/components/ui/segmented-control/types';

const { modelValue, items, size = 'md' } = defineProps<IVSegmentedControlProps>();

const emit = defineEmits<IVSegmentedControlEmits>();

const root = useTemplateRef<HTMLElement>('root');

const sizeClasses = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
};

const focusableIndex = computed(() => {
  const selectedIndex = items.findIndex((item) => item.value === modelValue);

  if (selectedIndex >= 0 && !items[selectedIndex].disabled) return selectedIndex;

  return items.findIndex((item) => !item.disabled);
});

const selectItem = (item: ISegmentedControlItem) => {
  if (item.disabled) return;
  emit('update:modelValue', item.value);
};

const findEnabled = (start: number, step: 1 | -1) => {
  for (let offset = 0; offset < items.length; offset++) {
    const index = (start + step * offset + items.length) % items.length;

    if (!items[index].disabled) return index;
  }

  return -1;
};

const onKeydown = (event: KeyboardEvent, index: number) => {
  let nextIndex = -1;

  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = findEnabled(index + 1, 1);
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = findEnabled(index - 1, -1);
  else if (event.key === 'Home') nextIndex = findEnabled(0, 1);
  else if (event.key === 'End') nextIndex = findEnabled(items.length - 1, -1);
  else return;

  event.preventDefault();

  const nextItem = items[nextIndex];

  if (!nextItem || nextItem.disabled) return;

  selectItem(nextItem);
  root.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
};
</script>
