<template>
  <VTextField
    component="textarea"
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :rows="rows"
    :mono="mono"
    :readonly="readonly"
    :disabled="disabled"
    :error="error"
    :hide-message="hideMessage"
    :maxlength="maxlength"
    @update:model-value="emit('update:modelValue', $event)"
    @enter="emit('enter', $event)"
    @blur="emit('blur', $event)"
    @focus="emit('focus', $event)"
  />
</template>

<script setup lang="ts">
import type { IVTextareaProps, IVTextareaEmits } from '@/components/ui/textarea/types';
import VTextField from '@/components/ui/text-field/VTextField.vue';

const {
  modelValue = '',
  label = '',
  placeholder = '',
  rows = 6,
  mono = false,
  readonly = false,
  disabled = false,
  error = '',
  hideMessage = false,
  maxlength,
} = defineProps<IVTextareaProps>();

const emit = defineEmits<IVTextareaEmits>();
</script>
