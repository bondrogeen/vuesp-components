<template>
  <fieldset class="min-w-0" :disabled="disabled">
    <legend v-if="label || $slots.label" class="mb-2 text-sm font-medium text-gray-dark-30 dark:text-white">
      <slot name="label">{{ label }}</slot>
    </legend>

    <div class="flex" :class="direction === 'horizontal' ? 'flex-wrap gap-x-6 gap-y-2.5' : 'flex-col gap-2.5'">
      <label
        v-for="(item, index) in items"
        :key="String(item.value)"
        class="group flex items-start gap-2.5"
        :class="disabled || item.disabled ? 'cursor-not-allowed' : 'cursor-pointer'"
      >
        <input
          type="radio"
          class="peer sr-only"
          :name="groupName"
          :value="item.value"
          :checked="item.value === modelValue"
          :disabled="disabled || item.disabled"
          :aria-describedby="item.description ? descriptionId(index) : undefined"
          @change="onChange(item.value)"
        />

        <span
          class="mt-0.5 flex shrink-0 items-center justify-center rounded-full border border-gray-light-10/80 transition-colors peer-checked:border-cyan-main peer-focus-visible:ring-2 peer-focus-visible:ring-cyan-main/60 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white peer-disabled:opacity-40 dark:border-white/20 dark:peer-focus-visible:ring-offset-night-main"
          :class="size === 'sm' ? 'size-4' : 'size-5'"
        >
          <span
            class="scale-0 rounded-full bg-cyan-main transition-transform"
            :class="[size === 'sm' ? 'size-2' : 'size-2.5', { 'scale-100': item.value === modelValue }]"
          ></span>
        </span>

        <span class="min-w-0 peer-disabled:opacity-40">
          <span
            class="block font-medium text-gray-dark-30 peer-checked:text-gray-dark-40 dark:text-gray-main dark:peer-checked:text-white"
            :class="size === 'sm' ? 'text-xs' : 'text-sm'"
          >
            {{ item.label }}
          </span>
          <span v-if="item.description" :id="descriptionId(index)" class="mt-0.5 block text-xs text-gray-dark-25 dark:text-gray-main">
            {{ item.description }}
          </span>
        </span>
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { useId } from 'vue';

import type { IVRadioGroupProps, IVRadioGroupEmits } from '@/components/ui/radio-group/types';

const { modelValue, items, name = '', direction = 'vertical', size = 'md', disabled = false, label = '' } = defineProps<IVRadioGroupProps>();

const emit = defineEmits<IVRadioGroupEmits>();

const uid = useId();
const groupName = name || `radio-group-${uid}`;
const descriptionId = (index: number) => `${uid}-description-${index}`;

const onChange = (value: string | number) => emit('update:modelValue', value);
</script>
