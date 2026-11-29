<template>
  <div class="w-full">
    <span v-if="label && !showHex" class="mb-1.5 block text-sm font-medium text-gray-dark-30 dark:text-white">{{ label }}</span>

    <div class="flex items-start gap-3">
      <input
        type="color"
        :value="swatchColor"
        :disabled="disabled"
        :aria-label="label || 'Цвет'"
        class="size-10 shrink-0 cursor-pointer appearance-none rounded-full border border-gray-light-10/80 bg-transparent p-0 transition disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60 dark:border-white/15 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0"
        @input="onSwatchInput"
      />

      <VTextField
        v-if="showHex"
        class="min-w-0 flex-1"
        :model-value="hexDraft"
        :label="label || 'HEX'"
        placeholder="#rrggbb"
        :error="hexError"
        :disabled="disabled"
        mono
        @update:model-value="onHexInput"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import type { IVColorInputProps, IVColorInputEmits } from '@/components/ui/color-input/types';
import VTextField from '@/components/ui/text-field/VTextField.vue';

const { modelValue, label = '', disabled = false, showHex = true } = defineProps<IVColorInputProps>();

const emit = defineEmits<IVColorInputEmits>();

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const HEX_FULL_RE = /^#[0-9a-f]{6}$/i;

const hexDraft = ref(modelValue);

watch(
  () => modelValue,
  (value) => {
    hexDraft.value = value;
  }
);

const isValidHex = (value: string) => HEX_RE.test(value);

const toFullHex = (value: string) => {
  const normalized = value.trim().toLowerCase();

  if (HEX_FULL_RE.test(normalized)) return normalized;

  if (/^#[0-9a-f]{3}$/i.test(normalized)) {
    return `#${normalized[1]}${normalized[1]}${normalized[2]}${normalized[2]}${normalized[3]}${normalized[3]}`;
  }

  return '#000000';
};

const swatchColor = computed(() => toFullHex(modelValue));

const hexError = computed(() => (hexDraft.value && !isValidHex(hexDraft.value) ? 'Формат: #rgb или #rrggbb' : ''));

const onHexInput = (value: string) => {
  hexDraft.value = value;

  const next = value.trim();

  if (isValidHex(next)) emit('update:modelValue', next);
};

const onSwatchInput = (event: Event) => {
  const value = (event.target as HTMLInputElement).value;

  hexDraft.value = value;
  emit('update:modelValue', value);
};
</script>
