<script setup lang="ts">
import ModuleHeader from '@/components/module/ModuleHeader.vue';
import VAlert from '@/components/ui/alert/VAlert.vue';
import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import VTextField from '@/components/ui/text-field/VTextField.vue';

import type { IModbusConnectionCardEmits, IModbusConnectionCardProps } from './types';

const {
  form,
  pinsWarning,
  summary,
  status,
  isConnected,
  canConnect,
  isDirty,
  isSettingsOpen,
  roles,
  bauds,
  parities,
  stopBits,
  channelItems,
  channelName,
  statusItems,
  roleName,
  baudName,
  parityName,
  stopBitsName,
  formatText,
  statusText,
  statusDotClass,
} = defineProps<IModbusConnectionCardProps>();
const emit = defineEmits<IModbusConnectionCardEmits>();
</script>

<template>
  <VCard variant="glass" padding="none" class="relative z-20">
    <ModuleHeader
      :status-dot-class="statusDotClass"
      :status-text="statusText"
      :summary="summary"
      :is-settings-open="isSettingsOpen"
      :settings-label="$t('modbus.settingsAria')"
      @toggle-settings="emit('toggle-settings')"
    >
      <template #meta>
        <span class="hidden h-4 w-px bg-gray-light-10/70 dark:bg-white/10 sm:block" />
        <span class="hidden font-mono text-xs text-gray-dark-25 dark:text-gray-main sm:inline">
          {{ $t('modbus.requests') }} {{ status.requests }} · {{ $t('modbus.errors') }} {{ status.errors }}
        </span>
        <span v-if="isDirty" class="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
          <span class="size-1.5 rounded-full bg-amber-500" />
          {{ $t('modbus.unsaved') }}
        </span>
      </template>
      <template #actions>
        <div class="w-32 shrink-0">
          <VSelect size="sm" hide-message :model-value="roleName" :items="roles" :disabled="isConnected" :label="$t('modbus.role')" @change="emit('role', $event)" />
        </div>
        <div class="w-28 shrink-0">
          <VSelect size="sm" hide-message :model-value="baudName" :items="bauds" :disabled="isConnected" :label="$t('modbus.baudRate')" @change="emit('baud', $event)" />
        </div>
        <VButton
          size="sm"
          :color="isConnected ? 'red' : 'blue'"
          :variant="isConnected ? 'outline' : 'solid'"
          :disabled="!isConnected && !canConnect"
          @click="emit('toggle-connection')"
        >
          {{ isConnected ? $t('modbus.disconnect') : $t('modbus.connect') }}
        </VButton>
      </template>
    </ModuleHeader>

    <div v-if="pinsWarning" class="border-b border-gray-light-10/70 px-4 py-3 dark:border-white/10">
      <VAlert variant="warning">{{ pinsWarning }}</VAlert>
    </div>

    <div v-if="isSettingsOpen" class="border-b border-gray-light-10/70 px-4 py-3 dark:border-white/10">
      <div class="flex flex-col gap-4">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <VSelect
            v-if="channelItems.length"
            size="sm"
            hide-message
            :model-value="channelName"
            :items="channelItems"
            :disabled="isConnected || channelItems.length === 1"
            :label="$t('modbus.channel')"
            @change="emit('channel', $event)"
          />
          <VSelect size="sm" hide-message :model-value="parityName" :items="parities" :disabled="isConnected" :label="$t('modbus.parity')" @change="emit('parity', $event)" />
          <VSelect size="sm" hide-message :model-value="stopBitsName" :items="stopBits" :disabled="isConnected" :label="$t('modbus.stopBits')" @change="emit('stop-bits', $event)" />
          <VTextField
            v-if="form.role !== 2"
            size="sm"
            hide-message
            :model-value="String(form.address)"
            :disabled="isConnected || form.role !== 1"
            :label="$t('modbus.address')"
            @update:model-value="emit('address', String($event))"
          />
        </div>

        <p class="text-xs text-gray-dark-25 dark:text-gray-main">{{ $t('modbus.format') }}: {{ formatText }}</p>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div v-for="item in statusItems" :key="item.label">
            <div class="text-xs text-gray-dark-25 dark:text-gray-main">{{ item.label }}</div>
            <div class="mt-1 text-sm font-semibold" :class="item.className">{{ item.value }}</div>
          </div>
        </div>
      </div>
    </div>

    <slot />
  </VCard>
</template>
