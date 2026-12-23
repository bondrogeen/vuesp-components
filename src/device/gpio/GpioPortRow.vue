<script setup lang="ts">
import { computed } from 'vue';

import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import type { IPort } from '../types';
import type { IGpioPortRowEmits, IGpioPortRowProps } from './types';
import {
  getLedClass,
  getPortRole,
  getRoleStyle,
  hasPortSettings,
  isValueVisible,
} from './helpers';
import GpioModeBadges from './GpioModeBadges.vue';
import GpioPortValue from './GpioPortValue.vue';

const { port, isExpanded = false, panelId, t, pinMap } = defineProps<IGpioPortRowProps>();

const emit = defineEmits<IGpioPortRowEmits>();

const role = computed(() => getPortRole(port));
const roleStyle = computed(() => getRoleStyle(role.value));
const ledClass = computed(() => getLedClass(port));
const isExpandable = computed(() => hasPortSettings(port, pinMap));
const showValue = computed(() => isValueVisible(port));
const controls = computed(() => panelId ?? `gpio-port-${port.gpio}`);

const onRowClick = () => {
  if (isExpandable.value) emit('toggle', port.gpio);
};

const onToggle = () => emit('toggle', port.gpio);

const onValue = (target: IPort, value: number) => emit('value', target, value);
</script>

<template>
  <div class="relative" :class="{ 'bg-cyan-main/5': isExpanded }">
    <span class="absolute inset-y-2 left-0 w-1 rounded-r-full" :class="roleStyle.bar" />

    <div
      class="grid grid-cols-[minmax(0,1fr)_2rem] items-center gap-x-3 gap-y-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_minmax(12rem,auto)_2.5rem] md:gap-4"
      :class="isExpandable ? 'cursor-pointer hover:bg-gray-light-30/60 dark:hover:bg-white/5' : ''"
      @click="onRowClick"
    >
      <div class="flex min-w-0 items-center gap-3">
        <span class="size-2 shrink-0 rounded-full" :class="ledClass" />

        <span class="truncate font-mono text-sm text-gray-dark-25 dark:text-gray-main">
          GPIO <span class="text-gray-dark-30 dark:text-white">{{ port.gpio }}</span>
        </span>

        <GpioModeBadges class="md:hidden" :port="port" :pin-map="pinMap" :t="t" compact />
        <GpioModeBadges class="hidden md:flex" :port="port" :pin-map="pinMap" :t="t" />
      </div>

      <GpioPortValue v-if="showValue" class="col-span-2 md:col-span-1" :port="port" :t="t" @value="onValue" />
      <span v-else class="hidden md:block md:col-span-1" />

      <div class="col-start-2 row-start-1 flex justify-end md:col-start-3">
        <VButton
          v-if="isExpandable"
          type="icon"
          size="sm"
          color="gray"
          variant="ghost"
          :aria-expanded="isExpanded"
          :aria-controls="controls"
          :aria-label="t('gpio.settings', { gpio: port.gpio })"
          :title="t('gpio.settings', { gpio: port.gpio })"
          @click.stop="onToggle"
        >
          <VIcon name="chevron-down" class="size-5 transition-transform" :class="{ 'rotate-180': isExpanded }" />
        </VButton>

        <span v-else class="size-8" />
      </div>
    </div>
  </div>
</template>
