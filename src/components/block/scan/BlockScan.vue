<script setup lang="ts">
import { computed, inject } from 'vue';
import VButton from '@/components/ui/button/VButton.vue';
import VList from '@/components/ui/list/VList.vue';
import VLoader from '@/components/ui/loader/VLoader.vue';
import VWifiIcon from '@/components/ui/wifiIcon/VWifiIcon.vue';
import type { II18nInstance } from '@/plugins/i18n/types';
import type { IBlockScanProps, IBlockScanEmit, IScanItem } from './types';

const props = defineProps<IBlockScanProps>();
const { items = [] } = props;

const i18n = inject<II18nInstance | null>('i18n', null);
const t = (key: string): string => props.t?.(key) ?? i18n?.$t(key) ?? key;

const emit = defineEmits<IBlockScanEmit>();

const listEncryption: string[] = ['OPEN', 'WEP', 'WPA_PSK', 'WPA2_PSK', 'WPA_WPA2_PSK', 'MAX', '', 'NO', 'AUTO'];

const listItems = computed(() => items.map(item => ({ ...item, name: item.ssid ?? item.name ?? '' })));

const onSelect = (item: IScanItem) => emit('select', item);
const onScan = (e: Event) => emit('scan', e);
</script>

<template>
  <div>
    <VList v-slot="{ item }" :items="listItems" class="bg-transparent! ring-0!">
      <div class="flex items-center w-full" @click="onSelect(item)">
        <div class="mr-2">
          <VWifiIcon v-bind="item" />
        </div>

        <div>
          <div class="text-sm">{{ item.ssid }}</div>

          <div class="text-gray-main text-xs">{{ t('security') }} : {{ item.encryptionType !== undefined ? listEncryption[item.encryptionType] : 'unknown' }}</div>
        </div>
      </div>
    </VList>

    <div v-if="!items.length" class="flex justify-center">
      <VLoader class="text-cyan-main"></VLoader>
    </div>

    <div class="flex justify-end mt-4">
      <VButton color="blue" @click="onScan">{{ t('scan') }}</VButton>
    </div>
  </div>
</template>
