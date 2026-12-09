<template>
  <div class="inline-flex items-center gap-1">
    <VButton type="icon" :size="size" :disabled="disabled || isMin" aria-label="Уменьшить" title="Уменьшить" @click="decrease">
      <span class="text-lg leading-none" aria-hidden="true">−</span>
    </VButton>

    <div :class="fieldWidth">
      <VTextField :model-value="current" :size="size" type="number" hide-message :disabled="disabled" class="text-center font-medium" @update:model-value="onInput" />
    </div>

    <VButton type="icon" :size="size" :disabled="disabled || isMax" aria-label="Увеличить" title="Увеличить" @click="increase">
      <VIcon name="add" :size="16" />
    </VButton>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { IVNumberStepperProps, IVNumberStepperEmits } from '@/components/ui/number-stepper/types';
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VTextField from '@/components/ui/text-field/VTextField.vue';

const { modelValue, min = 0, max = 100, step = 1, size = 'md', disabled = false } = defineProps<IVNumberStepperProps>();

const emit = defineEmits<IVNumberStepperEmits>();

const clamp = (value: number) => Math.min(max, Math.max(min, value));

const current = computed(() => clamp(Number(modelValue) || 0));

const isMin = computed(() => current.value <= min);

const isMax = computed(() => current.value >= max);

const fieldWidth = computed(() => (size === 'sm' ? 'w-16' : 'w-20'));

const update = (value: number) => {
  if (disabled) return;

  const next = Number(clamp(value).toFixed(6));

  if (next === current.value) return;

  emit('update:modelValue', next);
};

const decrease = () => update(current.value - Number(step));

const increase = () => update(current.value + Number(step));

const onInput = (value: string) => {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) return;

  update(parsed);
};
</script>
