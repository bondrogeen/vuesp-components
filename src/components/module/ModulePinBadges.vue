<script setup lang="ts">
import VBadge from '@/components/ui/badge/VBadge.vue';
import type { IModulePinBadgesProps } from './types';

const { items, emptyText = '' } = defineProps<IModulePinBadgesProps>();
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <VBadge
      v-for="item in items"
      :key="item.key"
      :color="item.color ?? 'gray'"
      :variant="item.variant ?? 'outline'"
      size="sm"
    >
      {{ item.label }}
    </VBadge>
    <span v-if="!items.length && emptyText" class="text-xs text-gray-dark-25 dark:text-gray-main">
      {{ emptyText }}
    </span>
  </div>
</template>
