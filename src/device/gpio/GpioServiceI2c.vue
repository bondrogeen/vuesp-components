<script setup lang="ts">
import { computed } from 'vue';

import VAlert from '@/components/ui/alert/VAlert.vue';
import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import type { IListItem } from '@/types';
import type { IGpioServiceI2cEmits, IGpioServiceI2cProps } from './types';

const { t, sda, scl, sdaItems, sclItems, errors } = defineProps<IGpioServiceI2cProps>();

const emit = defineEmits<IGpioServiceI2cEmits>();

const nameOf = (items: IListItem<number>[], value: number, fallback: string): string =>
  items.find((item) => item.value === value)?.name ?? fallback;

const sdaLabel = computed(() =>
  sda === null ? t('gpio.serviceUi.notSelected') : nameOf(sdaItems, sda, `GPIO ${sda}`),
);
const sclLabel = computed(() =>
  scl === null ? t('gpio.serviceUi.notSelected') : nameOf(sclItems, scl, `GPIO ${scl}`),
);

const onSda = (item: IListItem<number>) => emit('sda', item.value);
const onScl = (item: IListItem<number>) => emit('scl', item.value);
</script>

<template>
  <VCard variant="outline" padding="none">
    <div class="flex flex-col gap-4 p-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-medium">{{ t('gpio.serviceUi.i2c') }}</span>

        <VButton
          class="ml-auto"
          size="xs"
          color="gray"
          variant="outline"
          :disabled="sda === null && scl === null"
          :title="t('gpio.serviceUi.reset')"
          :aria-label="t('gpio.serviceUi.reset')"
          @click="emit('reset')"
        >
          <VIcon name="refresh" :size="14" />
          {{ t('gpio.serviceUi.reset') }}
        </VButton>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <VSelect
          size="sm"
          hide-message
          :model-value="sdaLabel"
          :items="sdaItems"
          :label="t('i2c.sda')"
          @change="onSda"
        />
        <VSelect
          size="sm"
          hide-message
          :model-value="sclLabel"
          :items="sclItems"
          :label="t('i2c.scl')"
          @change="onScl"
        />
      </div>

      <VAlert v-if="errors.length" variant="error">
        <ul class="list-disc pl-4">
          <li v-for="(error, index) in errors" :key="index">{{ error }}</li>
        </ul>
      </VAlert>

      <p class="text-xs text-gray-dark-25 dark:text-gray-main">{{ t('gpio.serviceUi.i2cHint') }}</p>
    </div>
  </VCard>
</template>
