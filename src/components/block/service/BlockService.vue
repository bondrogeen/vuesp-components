<script setup lang="ts">
import type { IListItem } from '@/types';
import type { IBlockServiceProps, IBlockServiceEmit } from './types';

const { locales } = defineProps<IBlockServiceProps>();

const emit = defineEmits<IBlockServiceEmit>();

const onLocale = (item: IListItem<string>) => emit('locale', item);

const getValueLocale = (local: string) => locales.find((i) => i.value === local)?.name;
</script>

<template>
  <div class="md:flex items-center mb-4">
    <div class="flex-auto text-gray-dark-25 dark:text-gray-light-10 mb-2">{{ $t('selectLang') }}</div>

    <div class="md:max-w-50">
      <v-select :model-value="getValueLocale(locale)" hide-message :label="$t('lang')" :items="locales" @change="onLocale" />
    </div>
  </div>

  <div class="flex items-center mb-4">
    <div class="flex-auto text-gray-dark-25 dark:text-gray-light-10">{{ $t('rebootDev') }}</div>

    <v-button class="min-w-24" color="red" variant="ghost" @click="emit('reboot', $event)">{{ $t('reboot') }}</v-button>
  </div>

  <div class="flex items-center mb-4">
    <div class="flex-auto text-gray-dark-25 dark:text-gray-light-10">{{ $t('resetConf') }}</div>

    <v-button class="min-w-24" color="red" variant="muted" @click="emit('reset', $event)">{{ $t('reset') }}</v-button>
  </div>
</template>
