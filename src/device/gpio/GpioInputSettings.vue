<script setup lang="ts">
import VSwitch from '@/components/ui/switch/VSwitch.vue';
import type {
  IGpioInputSettingsEmits,
  IGpioInputSettingsProps,
} from './types';

const { input, t } = defineProps<IGpioInputSettingsProps>();

const emit = defineEmits<IGpioInputSettingsEmits>();

const onIsButton = (value: boolean) => emit('isButton', input, value);
</script>

<template>
  <div>
    <VSwitch
      size="sm"
      :model-value="Boolean(input.isButton)"
      :label="t('gpio.button')"
      :description="t('gpio.inputButtonHint')"
      @update:model-value="onIsButton"
    />
  </div>

  <p class="mt-4 text-xs text-gray-dark-25 dark:text-gray-main">{{ t('gpio.inputApplyHint') }}</p>
</template>
