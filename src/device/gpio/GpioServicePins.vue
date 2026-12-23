<script setup lang="ts">
import VBadge from '@/components/ui/badge/VBadge.vue';
import { getServicePinColor, getServicePinLabel } from '../servicePins';
import type { IGpioServicePinsProps } from './types';

const { ports, pinMap, t } = defineProps<IGpioServicePinsProps>();
</script>

<template>
  <div>
    <div
      v-for="port in ports"
      :key="port.gpio"
      class="flex flex-wrap items-center gap-2 border-b border-gray-light-10/60 px-4 py-3 last:border-b-0 dark:border-white/5"
    >
      <span class="size-2 shrink-0 rounded-full bg-gray-main/40" />
      <span class="truncate font-mono text-sm text-gray-dark-25 dark:text-gray-main">
        GPIO <span class="text-gray-dark-30 dark:text-white">{{ port.gpio }}</span>
      </span>

      <VBadge :color="getServicePinColor(port)" variant="soft" size="sm">
        {{ getServicePinLabel(port, pinMap, t) }}
      </VBadge>
    </div>
  </div>
</template>
