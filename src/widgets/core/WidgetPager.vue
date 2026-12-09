<script setup lang="ts">
import { computed } from 'vue';

import VSegmentedControl from '@/components/ui/segmented-control/VSegmentedControl.vue';
import type { ISegmentedControlItem } from '@/components/ui/segmented-control/types';

import type { IWidgetPagerEmits, IWidgetPagerProps } from './types';

const { pages, modelValue, label = '' } = defineProps<IWidgetPagerProps>();

const emit = defineEmits<IWidgetPagerEmits>();

const items = computed<ISegmentedControlItem[]>(() =>
  pages.map((page, index) => ({
    value: page.id,
    label: String(index + 1),
    title: page.label,
  })),
);

const onSelect = (value: string | number) => {
  emit('update:modelValue', String(value));
};
</script>

<template>
  <VSegmentedControl
    :model-value="modelValue"
    :items="items"
    size="sm"
    :aria-label="label || undefined"
    @update:model-value="onSelect"
  />
</template>
