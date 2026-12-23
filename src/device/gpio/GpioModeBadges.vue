<script setup lang="ts">
import { computed } from 'vue';

import VBadge from '@/components/ui/badge/VBadge.vue';
import type { IGpioModeBadgesProps } from './types';
import {
  GPIO_INTERRUPT_CHANGE,
  getInterruptLabel,
  getModeLabel,
  getPortRole,
  getRoleStyle,
  getSingleModeCapabilityKey,
  isInputPort,
} from './helpers';
import {
  getServicePinColor,
  getServicePinLabel,
  isServicePort,
} from '../servicePins';

const { port, compact = false, pinMap, t } = defineProps<IGpioModeBadgesProps>();

const isService = computed(() => isServicePort(port));
const role = computed(() => getPortRole(port));
const roleStyle = computed(() => getRoleStyle(role.value));
const modeLabel = computed(() => getModeLabel(port) || '—');
const serviceLabel = computed(() => (isService.value ? getServicePinLabel(port, pinMap, t) : ''));
const serviceColor = computed(() => getServicePinColor(port));
const interruptLabel = computed(() => (isInputPort(port) && port.interrupt ? getInterruptLabel(port) : ''));
const isButtonActive = computed(
  () => isInputPort(port) && port.interrupt === GPIO_INTERRUPT_CHANGE && Boolean(port.isButton)
);
const capabilityKey = computed(() => getSingleModeCapabilityKey(port));
const capabilityLabel = computed(() => (capabilityKey.value ? t(capabilityKey.value) : ''));
</script>

<template>
  <div class="flex min-w-0 flex-wrap items-center gap-1.5">
    <VBadge v-if="isService" :color="serviceColor" variant="soft" size="sm">
      {{ serviceLabel }}
    </VBadge>

    <template v-else>
      <VBadge :color="roleStyle.badgeColor" :variant="roleStyle.badgeVariant" size="sm">
        <span class="font-mono">{{ modeLabel }}</span>
      </VBadge>

      <VBadge v-if="port.disabled" color="gray" variant="soft" size="sm">{{ t('gpio.disabled') }}</VBadge>
    </template>

    <VBadge v-if="!compact && interruptLabel" color="gray" variant="outline" size="sm">
      <span class="font-mono">{{ interruptLabel }}</span>
    </VBadge>

    <VBadge v-if="!compact && isButtonActive" color="cyan" variant="outline" size="sm">
      {{ t('gpio.button') }}
    </VBadge>

    <VBadge v-if="!compact && capabilityLabel" color="gray" variant="outline" size="sm">
      {{ capabilityLabel }}
    </VBadge>
  </div>
</template>
