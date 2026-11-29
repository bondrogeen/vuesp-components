<template>
  <div
    :role="variant === 'error' ? 'alert' : 'status'"
    :aria-live="variant === 'error' ? 'assertive' : 'polite'"
    class="relative flex gap-3 rounded-xl border p-4"
    :class="[variantClasses[variant], dismissible ? 'pr-12' : '']"
  >
    <VIcon :name="iconName" :size="18" class="mt-0.5 shrink-0" :class="iconClasses[variant]" />

    <div class="min-w-0 flex-1">
      <p v-if="title" class="text-sm font-semibold text-gray-dark-30 dark:text-white">{{ title }}</p>
      <div v-if="$slots.default" class="text-sm text-gray-dark-25 dark:text-gray-main" :class="{ 'mt-1': title }">
        <slot></slot>
      </div>
    </div>

    <VButton
      v-if="dismissible"
      type="icon"
      size="sm"
      class="absolute right-2 top-2"
      aria-label="Закрыть"
      title="Закрыть"
      @click="emit('dismiss')"
    >
      <VIcon name="close" :size="14" />
    </VButton>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { IVAlertProps, IVAlertEmits } from '@/components/ui/alert/types';
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

const { variant = 'info', title = '', dismissible = false, icon = '' } = defineProps<IVAlertProps>();

const emit = defineEmits<IVAlertEmits>();

const variantClasses = {
  info: 'border-blue-main/30 bg-blue-main/10',
  success: 'border-green-main/30 bg-green-main/10',
  warning: 'border-amber-main/30 bg-amber-main/10',
  error: 'border-red-main/30 bg-red-main/10',
};

const iconClasses = {
  info: 'text-blue-main',
  success: 'text-green-main',
  warning: 'text-amber-main',
  error: 'text-red-main',
};

const variantIcons = {
  info: 'info',
  success: 'check',
  warning: 'noti',
  error: 'noti',
};

const iconName = computed(() => icon || variantIcons[variant]);
</script>
