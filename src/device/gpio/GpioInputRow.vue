<script setup lang="ts">
import { computed } from 'vue';

import VBadge from '@/components/ui/badge/VBadge.vue';
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import { PORT_MODES } from '../constants';
import type { IPort } from '../types';
import type { IGpioInputRowEmits, IGpioInputRowProps } from './types';
import { GPIO_INTERRUPT_CHANGE } from './helpers';
import GpioModeBadges from './GpioModeBadges.vue';
import GpioPortValue from './GpioPortValue.vue';

const { input, isExpanded = false, panelId, t } = defineProps<IGpioInputRowProps>();

const emit = defineEmits<IGpioInputRowEmits>();

const port = computed<IPort>(() => ({
  gpio: input.index,
  value: input.value,
  mode: PORT_MODES.INPUT,
  interrupt: GPIO_INTERRUPT_CHANGE,
  list: PORT_MODES.INPUT,
  disabled: 0,
  isButton: input.isButton,
  command: 0,
  isPressed: 0,
  count: 0,
  debounce: 0,
  valueOld: 0,
  pressStart: 0,
  role: 0,
  channel: 0,
  owner: 0,
}));

const controls = computed(() => panelId ?? `gpio-input-${input.index}`);

const onRowClick = () => emit('toggle', input.index);
const onToggle = () => emit('toggle', input.index);
</script>

<template>
  <div class="relative" :class="{ 'bg-cyan-main/5': isExpanded }">
    <span class="absolute inset-y-2 left-0 w-1 rounded-r-full bg-cyan-main" />

    <div
      class="grid cursor-pointer grid-cols-[minmax(0,1fr)_2rem] items-center gap-x-3 gap-y-2 px-4 py-3 hover:bg-gray-light-30/60 md:grid-cols-[minmax(0,1fr)_minmax(12rem,auto)_2.5rem] md:gap-4 dark:hover:bg-white/5"
      @click="onRowClick"
    >
      <div class="flex min-w-0 items-center gap-3">
        <span class="size-2 shrink-0 rounded-full bg-cyan-main" />

        <span class="truncate font-mono text-sm text-gray-dark-25 dark:text-gray-main">
          {{ t('gpio.input', { index: input.index }) }}
        </span>

        <GpioModeBadges class="md:hidden" :port="port" :t="t" compact />
        <GpioModeBadges class="hidden md:flex" :port="port" :t="t" />

        <VBadge v-if="!input.isButton" color="gray" variant="outline" size="sm">
          {{ t('gpio.switch') }}
        </VBadge>
      </div>

      <GpioPortValue class="col-span-2 md:col-span-1" :port="port" :t="t" />

      <div class="col-start-2 row-start-1 flex justify-end md:col-start-3">
        <VButton
          type="icon"
          size="sm"
          color="gray"
          variant="ghost"
          :aria-expanded="isExpanded"
          :aria-controls="controls"
          :aria-label="t('gpio.settings', { gpio: input.index })"
          :title="t('gpio.settings', { gpio: input.index })"
          @click.stop="onToggle"
        >
          <VIcon name="chevron-down" class="size-5 transition-transform" :class="{ 'rotate-180': isExpanded }" />
        </VButton>
      </div>
    </div>
  </div>
</template>
