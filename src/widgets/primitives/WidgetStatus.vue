<script setup lang="ts">
import { computed } from 'vue';

import VBadge from '@/components/ui/badge/VBadge.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

import type { IWidgetStatusProps, TWidgetStatusTone } from './types';

const {
  label,
  tone = 'neutral',
  icon = '',
  size = 'sm',
} = defineProps<IWidgetStatusProps>();

const color = computed(() => {
  const colors: Record<TWidgetStatusTone, 'gray' | 'cyan' | 'green' | 'amber' | 'red'> = {
    neutral: 'gray',
    info: 'cyan',
    success: 'green',
    warning: 'amber',
    danger: 'red',
  };

  return colors[tone];
});
</script>

<template>
  <VBadge :color="color" :size="size" variant="soft">
    <VIcon v-if="icon" :name="icon" class="size-3" />
    {{ label }}
  </VBadge>
</template>
