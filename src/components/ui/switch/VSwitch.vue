<template>
  <div class="flex items-center gap-3" :class="{ 'opacity-40': disabled }">
    <button
      type="button"
      role="switch"
      :aria-checked="isOn"
      :aria-labelledby="label || $slots.default ? switchId : undefined"
      :aria-describedby="description ? descriptionId : undefined"
      :aria-busy="loading || undefined"
      :disabled="disabled || loading"
      class="relative inline-flex shrink-0 items-center rounded-full p-1 transition-colors duration-200 not-disabled:cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60"
      :class="[sizeClasses[size], isOn ? 'bg-cyan-main' : 'bg-gray-main/20']"
      @click="onToggle"
    >
      <span
        class="flex items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200"
        :class="[thumbClasses[size], isOn ? thumbTranslate[size] : 'translate-x-0']"
      >
        <VLoader v-if="loading" size="sm" class="text-cyan-main" />
      </span>
    </button>

    <span v-if="label || description || $slots.default" class="min-w-0">
      <span :id="switchId" class="block text-sm font-medium text-gray-dark-30 dark:text-white">
        <slot>{{ label }}</slot>
      </span>
      <span v-if="description" :id="descriptionId" class="mt-1 block text-xs text-gray-dark-25 dark:text-gray-main">
        {{ description }}
      </span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';

import type { IVSwitchProps, IVSwitchEmits } from '@/components/ui/switch/types';
import VLoader from '@/components/ui/loader/VLoader.vue';

const { modelValue = false, disabled = false, loading = false, size = 'md', label = '', description = '' } = defineProps<IVSwitchProps>();

const emit = defineEmits<IVSwitchEmits>();

const switchId = useId();
const descriptionId = `${switchId}-description`;

const isOn = computed(() => Boolean(modelValue));

const sizeClasses = {
  sm: 'h-6 w-10',
  md: 'h-7 w-12',
};

const thumbClasses = {
  sm: 'size-4',
  md: 'size-5',
};

const thumbTranslate = {
  sm: 'translate-x-4',
  md: 'translate-x-5',
};

const onToggle = () => {
  if (!disabled && !loading) emit('update:modelValue', !isOn.value);
};
</script>
