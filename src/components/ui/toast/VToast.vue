<template>
  <div
    :role="variant === 'error' ? 'alert' : 'status'"
    :aria-live="variant === 'error' ? 'assertive' : 'polite'"
    class="pointer-events-auto flex w-full gap-3 rounded-xl border p-4 shadow-lg backdrop-blur"
    :class="variantClasses[variant]"
  >
    <VIcon :name="variantIcons[variant]" :size="18" class="mt-0.5 shrink-0" :class="iconClasses[variant]" />

    <div class="min-w-0 flex-1">
      <p v-if="title" class="text-sm font-semibold text-gray-dark-30 dark:text-white">{{ title }}</p>
      <p v-if="description" class="text-sm text-gray-dark-25 dark:text-gray-main" :class="{ 'mt-1': title }">{{ description }}</p>

      <div v-if="$slots.action" class="mt-2">
        <slot name="action"></slot>
      </div>
    </div>

    <VButton v-if="closable" type="icon" size="sm" class="shrink-0" aria-label="Закрыть" title="Закрыть" @click="emit('close')">
      <VIcon name="close" :size="14" />
    </VButton>
  </div>
</template>

<script setup lang="ts">
import type { IVToastProps, IVToastEmits, TToastVariant } from '@/components/ui/toast/types';
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

const { variant = 'info', title = '', description = '', closable = true } = defineProps<IVToastProps>();

const emit = defineEmits<IVToastEmits>();

const variantClasses: Record<TToastVariant, string> = {
  info: 'border-blue-main/30 bg-blue-main/10',
  success: 'border-green-main/30 bg-green-main/10',
  warning: 'border-amber-main/30 bg-amber-main/10',
  error: 'border-red-main/30 bg-red-main/10',
};

const iconClasses: Record<TToastVariant, string> = {
  info: 'text-blue-main',
  success: 'text-green-main',
  warning: 'text-amber-main',
  error: 'text-red-main',
};

const variantIcons: Record<TToastVariant, string> = {
  info: 'info',
  success: 'check',
  warning: 'noti',
  error: 'noti',
};
</script>
