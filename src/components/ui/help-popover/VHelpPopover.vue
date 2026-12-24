<template>
  <VTooltip :disabled="disabled">
    <template #activator>
      <VIcon name="info" :size="16" class="text-gray-main transition hover:text-gray-dark-30 dark:hover:text-white" />
    </template>

    <template #default="{ show }">
      <div v-if="show" class="glass-popover w-56 rounded-md px-3 py-2 text-xs leading-relaxed text-gray-dark-30 dark:text-white">
        <slot></slot>
      </div>
    </template>
  </VTooltip>
</template>

<script setup lang="ts">
import type { IVHelpPopoverProps } from '@/components/ui/help-popover/types';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VTooltip from '@/components/ui/tooltip/VTooltip.vue';

const { disabled = false } = defineProps<IVHelpPopoverProps>();
</script>
