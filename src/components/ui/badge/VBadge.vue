<template>
  <span class="inline-flex items-center gap-1 whitespace-nowrap rounded-full font-medium" :class="[variantClasses[variant][color], sizeClasses[size]]">
    <slot></slot>
  </span>
</template>

<script setup lang="ts">
import type { TBadgeColor, TBadgeVariant, IVBadgeProps } from '@/components/ui/badge/types';

const { color = 'gray', size = 'sm', variant = 'soft' } = defineProps<IVBadgeProps>();

const sizeClasses = {
  sm: 'h-6 px-2 text-xs',
  md: 'h-8 px-3 text-sm',
};

const variantClasses: Record<TBadgeVariant, Record<TBadgeColor, string>> = {
  soft: {
    gray: 'bg-white/5 text-gray-dark-25 dark:bg-white/10 dark:text-gray-main',
    cyan: 'bg-cyan-main/15 text-cyan-main',
    green: 'bg-green-main/15 text-green-main',
    amber: 'bg-amber-main/15 text-amber-main',
    red: 'bg-red-main/15 text-red-main',
  },
  outline: {
    gray: 'border border-gray-light-10/70 text-gray-dark-25 dark:border-white/15 dark:text-gray-main',
    cyan: 'border border-cyan-main/40 text-cyan-main',
    green: 'border border-green-main/40 text-green-main',
    amber: 'border border-amber-main/40 text-amber-main',
    red: 'border border-red-main/40 text-red-main',
  },
};
</script>
