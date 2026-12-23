<script setup lang="ts">
import VAlert from '@/components/ui/alert/VAlert.vue';
import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import type { IListItem } from '@/types';
import type { IGpioServiceUartEmits, IGpioServiceUartProps } from './types';

const { t, rows, canAdd, emptyHint } = defineProps<IGpioServiceUartProps>();

const emit = defineEmits<IGpioServiceUartEmits>();

const nameOf = (items: IListItem<number>[], value: number, fallback: string): string =>
  items.find((item) => item.value === value)?.name ?? fallback;

const pinLabel = (items: IListItem<number>[], pin: number | null): string =>
  pin === null ? t('gpio.serviceUi.notSelected') : nameOf(items, pin, `GPIO ${pin}`);

const controllerLabel = (items: IListItem<number>[], channel: number): string =>
  nameOf(items, channel, `UART${channel}`);

const deLabel = (items: IListItem<number>[], pin: number | null): string => {
  if (pin === null) return t('gpio.serviceUi.deAuto');
  return nameOf(items, pin, `GPIO ${pin}`);
};
</script>

<template>
  <VCard variant="outline" padding="none">
    <div class="flex flex-col gap-4 p-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-medium">{{ t('gpio.serviceUi.uart') }}</span>

        <VButton
          class="ml-auto"
          type="icon"
          size="sm"
          color="cyan"
          variant="soft"
          :disabled="!canAdd"
          :title="t('gpio.serviceUi.addChannel')"
          :aria-label="t('gpio.serviceUi.addChannel')"
          @click="emit('add')"
        >
          <VIcon name="add" :size="16" />
        </VButton>
      </div>

      <p v-if="emptyHint" class="text-xs text-gray-dark-25 dark:text-gray-main">{{ emptyHint }}</p>

      <div v-if="rows.length" class="flex flex-col gap-4">
        <div
          v-for="row in rows"
          :key="row.key"
          class="flex flex-col gap-4 rounded-lg border border-gray-light-10/70 p-4 dark:border-white/10"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-sm font-medium">{{ row.channelName }}</span>

            <VButton
              class="ml-auto"
              type="icon"
              size="sm"
              color="gray"
              variant="ghost"
              :title="t('gpio.serviceUi.removeChannel')"
              :aria-label="t('gpio.serviceUi.removeChannel')"
              @click="emit('remove', row.key)"
            >
              <VIcon name="trash" :size="16" />
            </VButton>
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <VSelect
              size="sm"
              hide-message
              :model-value="controllerLabel(row.controllerItems, row.channel)"
              :items="row.controllerItems"
              :label="t('gpio.serviceUi.controller')"
              @change="(item) => emit('channel', row.key, item.value)"
            />
            <VSelect
              size="sm"
              hide-message
              :model-value="pinLabel(row.rxItems, row.rxPin)"
              :items="row.rxItems"
              :label="t('gpio.serviceUi.rx')"
              @change="(item) => emit('rx', row.key, item.value)"
            />
            <VSelect
              size="sm"
              hide-message
              :model-value="pinLabel(row.txItems, row.txPin)"
              :items="row.txItems"
              :label="t('gpio.serviceUi.tx')"
              @change="(item) => emit('tx', row.key, item.value)"
            />
            <VSelect
              size="sm"
              hide-message
              :model-value="deLabel(row.deItems, row.dePin)"
              :items="row.deItems"
              :label="t('gpio.serviceUi.de')"
              @change="(item) => emit('de', row.key, item.value)"
            />
          </div>

          <VAlert v-if="row.errors.length" variant="error">
            <ul class="list-disc pl-4">
              <li v-for="(error, index) in row.errors" :key="index">{{ error }}</li>
            </ul>
          </VAlert>
        </div>
      </div>
    </div>
  </VCard>
</template>
