<script setup lang="ts">
import { computed } from 'vue';

import VSelect from '@/components/ui/select/VSelect.vue';
import VSwitch from '@/components/ui/switch/VSwitch.vue';
import type { IListItem } from '@/types';
import { isServicePort } from '../servicePins';
import type {
  IGpioInterrupt,
  IGpioModeOption,
  IGpioPortSettingsEmits,
  IGpioPortSettingsProps,
} from './types';
import {
  GPIO_INTERRUPTS,
  GPIO_INTERRUPT_CHANGE,
  GPIO_INTERRUPT_OFF,
  getAvailableModes,
  getInterruptLabel,
  getModeDescriptionKey,
  getModeLabel,
  isInputPort,
} from './helpers';

const {
  port,
  t,
  modeItems: providedModeItems,
  modeLabel: providedModeLabel,
  pinMap,
} = defineProps<IGpioPortSettingsProps>();

const emit = defineEmits<IGpioPortSettingsEmits>();

const modeItems = computed<IGpioModeOption[]>(() => {
  if (providedModeItems?.length) return providedModeItems;
  return getAvailableModes(port, pinMap);
});
const modeLabel = computed(() => providedModeLabel || getModeLabel(port) || '—');
const hasModeChoice = computed(() => modeItems.value.length > 1 || isServicePort(port));
const modeDescription = computed(() => {
  const matched = modeItems.value.find((item) => item.name === modeLabel.value);
  if (matched?.descriptionKey) return t(matched.descriptionKey);

  const key = getModeDescriptionKey(port);
  return key ? t(key) : '';
});
const interruptLabel = computed(() => getInterruptLabel(port));
const showButton = computed(() => isInputPort(port) && port.interrupt === GPIO_INTERRUPT_CHANGE);
const showDebounce = computed(() => isInputPort(port) && port.interrupt !== GPIO_INTERRUPT_OFF);

const onMode = (item: IListItem<number>) => emit('mode', port, item.value);
const onInterrupt = (item: IGpioInterrupt) => emit('interrupt', port, item.value);
const onIsButton = (value: boolean) => emit('isButton', port, value);
const onDebounce = (value: boolean) => emit('debounce', port, value);
</script>

<template>
  <div class="grid gap-4" :class="{ 'sm:grid-cols-2': isInputPort(port) }">
    <div v-if="hasModeChoice" :class="{ 'sm:col-span-2': !isInputPort(port) }">
      <VSelect
        size="sm"
        hide-message
        :model-value="modeLabel"
        :label="t('mode')"
        :items="modeItems"
        @change="onMode"
      />

      <p v-if="modeDescription" class="mt-1 text-xs text-gray-dark-25 dark:text-gray-main">
        {{ modeDescription }}
      </p>
    </div>

    <div v-if="isInputPort(port)" :class="{ 'sm:col-span-2': !hasModeChoice }">
      <VSelect
        size="sm"
        hide-message
        :model-value="interruptLabel"
        :label="t('interrupt')"
        :items="GPIO_INTERRUPTS"
        @change="onInterrupt"
      />
    </div>
  </div>

  <div v-if="showButton" class="mt-4">
    <VSwitch
      size="sm"
      :model-value="Boolean(port.isButton)"
      :label="t('gpio.button')"
      :description="t('message.shortPress')"
      @update:model-value="onIsButton"
    />
  </div>

  <div v-if="showDebounce" class="mt-4">
    <VSwitch
      size="sm"
      :model-value="port.debounce !== 0"
      :label="t('gpio.debounce')"
      :description="t('gpio.debounceHint')"
      @update:model-value="onDebounce"
    />
  </div>
</template>
