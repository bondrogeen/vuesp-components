<script setup lang="ts">
import type { IBlockUpdateEmits, IBlockUpdateProps } from './types';

import { inject, reactive } from 'vue';
import { toByte } from '@/helpers';

import VButton from '@/components/ui/button/VButton.vue';
import VFile from '@/components/ui/file/VFile.vue';
import type { II18nInstance } from '@/plugins/i18n/types';

const props = defineProps<IBlockUpdateProps>();
const emit = defineEmits<IBlockUpdateEmits>();

const i18n = inject<II18nInstance | null>('i18n', null);
const t = (key: string): string => props.t?.(key) ?? i18n?.$t(key) ?? key;

interface IFiles {
  firmware: FileList | null;
  littlefs: FileList | null;
}

const files = reactive<IFiles>({ firmware: null, littlefs: null });

const getFileNames = (file: FileList | null) =>
  file
    ? Array.from(file)
        .map((i: File) => `${i.name} (${toByte(i.size)})`)
        .join('')
    : '';

const getFormData = (files: FileList, name: string) => {
  const body = new FormData();
  for (let i = 0; i < files.length; i++) {
    const file = files.item(i);
    if (!file) return;
    body.append(`file[${i}]`, file, name);
  }
  return body;
};

const onUpdate = (name: string, files: FileList | null) => {
  if (!files) return;
  const date = getFormData(files, name);
  if (!date) return;
  emit('update', name, date);
};
</script>

<template>
  <div>
    <div v-for="(file, key) in files" :key="key" class="mb-4 flex items-center">
      <VFile accept=".bin" @change="files[key] = $event" class="flex-auto">
        <div class="md:flex">
          <h6 class="text-gray-dark-25 dark:text-gray-light-10 first-letter:uppercase min-w-19">{{ key }}:</h6>
          <slot :file="getFileNames(file)"></slot>
        </div>
      </VFile>

      <VButton class="min-w-24" color="blue" :disabled="Boolean(!file)" @click="onUpdate(`${key}.bin`, file)">{{ t('btnUpdate') }}</VButton>
    </div>
  </div>
</template>
