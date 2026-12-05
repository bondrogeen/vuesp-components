<script setup lang="ts">
import { inject } from 'vue';
import type { IListItem } from '@/types';
import VButton from '@/components/ui/button/VButton.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import type { II18nInstance } from '@/plugins/i18n/types';
import type { IBlockServiceProps, IBlockServiceEmit } from './types';

const props = defineProps<IBlockServiceProps>();
const { locales } = props;

const i18n = inject<II18nInstance | null>('i18n', null);
const t = (key: string): string => props.t?.(key) ?? i18n?.$t(key) ?? key;

const emit = defineEmits<IBlockServiceEmit>();

const onLocale = (item: IListItem<string>) => emit('locale', item);

const getValueLocale = (local: string) => locales.find((i) => i.value === local)?.name;
</script>

<template>
  <div class="md:flex items-center mb-4">
    <div class="flex-auto text-gray-dark-25 dark:text-gray-light-10 mb-2">{{ t('selectLang') }}</div>

    <div class="md:max-w-50">
      <VSelect :model-value="getValueLocale(locale)" hide-message :label="t('lang')" :items="locales" @change="onLocale" />
    </div>
  </div>

  <div class="flex items-center mb-4">
    <div class="flex-auto text-gray-dark-25 dark:text-gray-light-10">{{ t('rebootDev') }}</div>

    <VButton class="min-w-24" color="red" variant="ghost" @click="emit('reboot', $event)">{{ t('reboot') }}</VButton>
  </div>

  <div class="flex items-center mb-4">
    <div class="flex-auto text-gray-dark-25 dark:text-gray-light-10">{{ t('resetConf') }}</div>

    <VButton class="min-w-24" color="red" variant="muted" @click="emit('reset', $event)">{{ t('reset') }}</VButton>
  </div>
</template>
