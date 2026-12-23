<script setup lang="ts">
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import type { IModuleHeaderEmits, IModuleHeaderProps } from './types';

const {
  statusDotClass,
  statusText,
  summary = '',
  isSettingsOpen = false,
  settingsLabel,
} = defineProps<IModuleHeaderProps>();

const emit = defineEmits<IModuleHeaderEmits>();
</script>

<template>
  <div class="flex flex-wrap items-center gap-3 border-b border-gray-light-10/70 px-4 py-3 dark:border-white/10">
    <div class="flex items-center gap-2">
      <span class="size-2.5 rounded-full" :class="statusDotClass" />
      <span class="text-sm font-medium">{{ statusText }}</span>
    </div>
    <span
      v-if="summary || $slots.summary"
      class="hidden h-4 w-px bg-gray-light-10/70 dark:bg-white/10 sm:block"
    />
    <slot name="summary">
      <span v-if="summary" class="min-w-0 truncate font-mono text-xs text-gray-dark-25 dark:text-gray-main">
        {{ summary }}
      </span>
    </slot>
    <slot name="meta" />
    <div class="ml-auto flex flex-wrap items-center gap-2">
      <slot name="actions" />
      <VButton
        type="icon"
        size="sm"
        :variant="isSettingsOpen ? 'soft' : 'ghost'"
        color="gray"
        :title="settingsLabel"
        :aria-label="settingsLabel"
        @click="emit('toggle-settings')"
      >
        <VIcon name="settings" :size="17" />
      </VButton>
    </div>
  </div>
</template>
