<script setup lang="ts">
import type { IBlockStatusProps } from './types';

import { ref, computed, onMounted, onUnmounted } from 'vue';
import { formatMemory, secToTime } from '@/helpers';

const { id = 0, firmware = [], totalBytes = 0, usedBytes = 0, uptime = 0, pkg } = defineProps<IBlockStatusProps>();

const time = ref(uptime);
let idTime = null as ReturnType<typeof setTimeout> | null;

const getFirmware = computed(() => firmware.join('.'));

const store = computed(() => [
  { name: 'used', value: formatMemory(usedBytes) },
  { name: 'available', value: formatMemory(totalBytes - usedBytes) },
  { name: 'total', value: formatMemory(totalBytes) },
]);

const date = computed(() => [
  { name: 'uptime', value: secToTime(time.value) },
  { name: 'ID', value: `${id.toString(16)} (${id})` },
  { name: 'firmware', value: getFirmware.value },
  { name: 'version', value: pkg?.version },
]);

const percent = computed(() => (usedBytes ? Math.round((usedBytes * 100) / totalBytes) : 0));

const timeUp = () => {
  time.value++;
  idTime = setTimeout(timeUp, 1000);
};

onMounted(() => {
  timeUp();
});

onUnmounted(() => {
  time.value = 0;
  if (idTime) clearTimeout(idTime);
});
</script>

<template>
  <div class="grid grid-cols-1 gap-4 lg:max-w-90 min-w-64">
    <div class="flex flex-col w-full items-center gap-2">
      <div class="relative block h-4 w-full select-none overflow-hidden rounded-md bg-gray-light-10/70 dark:bg-white/10" :title="`${percent}%`">
        <div class="absolute left-28 top-1/2 -translate-1/2 text-center text-sm font-bold leading-none text-gray-dark-40 dark:text-white">{{ percent }}%</div>

        <div class="relative h-4 overflow-hidden rounded-md bg-cyan-main transition-all duration-500" :style="`width: ${percent}%`">
          <div class="absolute left-28 top-1/2 -translate-1/2 text-sm font-bold text-white text-center leading-none">{{ percent }}%</div>
        </div>
      </div>

      <div class="flex justify-between w-full text-xs">
        <div v-for="item of store" :key="item.name" class="flex-auto">
          <div class="text-gray-dark-25 dark:text-white/50"><slot name="name" :item="item"></slot></div>

          <div>{{ item.value }}</div>
        </div>
      </div>
    </div>

    <div class="text-sm">
      <div v-for="item of date" :key="item.name" class="flex justify-between items-center">
        <div class="text-gray-dark-25 dark:text-white/50 text-left">
          <slot name="name" :item="item"></slot>
        </div>

        <div class="text-right text-xs">{{ item.value }}</div>
      </div>
    </div>

    <div>
      <slot :home="pkg?.homepage" :repo="pkg?.repository?.url"></slot>
    </div>
  </div>
</template>
