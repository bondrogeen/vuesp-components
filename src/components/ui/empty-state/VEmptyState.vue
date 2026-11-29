<template>
  <VCard variant="outline">
    <div class="flex flex-col items-center gap-3 text-center">
      <span class="flex size-12 items-center justify-center rounded-full bg-cyan-main/10 text-cyan-main">
        <VIcon :name="icon" :size="24" />
      </span>

      <div class="min-w-0">
        <p class="text-sm font-semibold text-gray-dark-30 dark:text-white">{{ title }}</p>
        <p v-if="description" class="mt-1 text-xs text-gray-dark-25 dark:text-gray-main">{{ description }}</p>
      </div>

      <div v-if="$slots.action" class="pt-1">
        <slot name="action"></slot>
      </div>
    </div>
  </VCard>
</template>

<script setup lang="ts">
import type { IVEmptyStateProps } from '@/components/ui/empty-state/types';
import VCard from '@/components/ui/card/VCard.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

const { title, description = '', icon = 'info' } = defineProps<IVEmptyStateProps>();
</script>
