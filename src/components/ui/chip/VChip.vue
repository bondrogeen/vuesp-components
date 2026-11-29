<template>
  <span class="inline-flex items-center rounded-full transition-colors" :class="[getClass, sizeClasses[size], { 'opacity-40': disabled }]">
    <button
      type="button"
      :aria-pressed="selected ? 'true' : 'false'"
      :disabled="disabled"
      class="inline-flex h-full items-center gap-1 rounded-full font-medium transition-colors not-disabled:cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60"
      :class="buttonClasses[size]"
      @click="onClick"
    >
      <slot name="icon"></slot>
      <slot></slot>
    </button>

    <button
      v-if="removable"
      type="button"
      :disabled="disabled"
      class="me-1 flex size-6 shrink-0 items-center justify-center rounded-full transition-colors not-disabled:cursor-pointer hover:bg-black/5 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60 dark:hover:bg-white/10"
      aria-label="Удалить"
      title="Удалить"
      @click="onRemove"
    >
      <VIcon name="close" :size="14" />
    </button>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { IVChipProps, IVChipEmits } from '@/components/ui/chip/types';
import VIcon from '@/components/ui/icon/VIcon.vue';

const { selected = false, disabled = false, removable = false, variant = 'soft', size = 'md' } = defineProps<IVChipProps>();

const emit = defineEmits<IVChipEmits>();

const sizeClasses = {
  sm: 'h-8 text-xs',
  md: 'h-10 text-sm',
};

const buttonClasses = {
  sm: 'px-3',
  md: 'px-4',
};

const getClass = computed(() => {
  if (variant === 'outline') {
    return selected
      ? 'border border-cyan-main/40 bg-cyan-main/15 text-cyan-main'
      : 'border border-gray-light-10/70 text-gray-dark-25 dark:border-white/10 dark:text-gray-main';
  }

  return selected ? 'bg-cyan-main/15 text-cyan-main' : 'bg-white/5 text-gray-dark-25 dark:text-gray-main';
});

const onClick = (e: Event) => {
  if (!disabled) emit('click', e);
};

const onRemove = (e: Event) => {
  if (!disabled) emit('remove', e);
};
</script>
