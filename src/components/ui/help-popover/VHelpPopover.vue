<template>
  <VTooltip :disabled="disabled">
    <template #activator>
      <VButton type="icon" size="sm" :disabled="disabled" aria-label="Подсказка" title="Подсказка">
        <VIcon name="info" :size="16" />
      </VButton>
    </template>

    <template #default="{ show }">
      <div v-if="show" class="glass-popover absolute left-0 top-full z-20 mt-2 w-56 rounded-md px-3 py-2 text-xs text-gray-dark-30 dark:text-white">
        <slot></slot>
      </div>
    </template>
  </VTooltip>
</template>

<script setup lang="ts">
import type { IVHelpPopoverProps } from '@/components/ui/help-popover/types';
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VTooltip from '@/components/ui/tooltip/VTooltip.vue';

const { disabled = false } = defineProps<IVHelpPopoverProps>();
</script>
