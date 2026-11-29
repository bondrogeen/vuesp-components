<template>
  <span class="inline-flex items-center">
    <button
      v-bind="$attrs"
      type="button"
      :disabled="disabled"
      :aria-label="label ? undefined : 'Скопировать'"
      :title="label ? undefined : 'Скопировать'"
      class="inline-flex items-center justify-center gap-2 rounded-md font-medium transition not-disabled:cursor-pointer disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60"
      :class="[variantClasses[variant], label ? labelSizeClasses[size] : iconSizeClasses[size]]"
      @click="onCopy"
    >
      <VIcon :name="copied ? 'check' : 'copy'" :size="size === 'sm' ? 14 : 16" :class="{ 'text-green-main': copied }" />
      <span v-if="label">{{ label }}</span>
    </button>

    <span class="sr-only" aria-live="polite">{{ copied ? 'Скопировано' : '' }}</span>
  </span>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';

import type { IVCopyButtonProps, IVCopyButtonEmits } from '@/components/ui/copy-button/types';
import VIcon from '@/components/ui/icon/VIcon.vue';

defineOptions({ inheritAttrs: false });

const { value, label = '', size = 'md', variant = 'soft', disabled = false } = defineProps<IVCopyButtonProps>();

const emit = defineEmits<IVCopyButtonEmits>();

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const variantClasses = {
  soft: 'bg-cyan-main/10 text-cyan-main hover:bg-cyan-main/20',
  ghost: 'bg-transparent text-gray-main hover:bg-cyan-main/10 hover:text-cyan-main',
  outline: 'border border-gray-light-10/70 text-gray-main hover:border-cyan-main/60 hover:text-cyan-main dark:border-white/10',
};

const labelSizeClasses = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-3 text-sm',
};

const iconSizeClasses = {
  sm: 'size-8',
  md: 'size-10',
};

const resetCopied = () => {
  copied.value = false;
  timer = undefined;
};

const onCopy = async () => {
  if (disabled) return;

  try {
    await navigator.clipboard.writeText(value);
  } catch {
    return;
  }

  copied.value = true;
  emit('copied');

  if (timer) clearTimeout(timer);
  timer = setTimeout(resetCopied, 1500);
};

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});
</script>
