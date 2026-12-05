<script setup lang="ts">
import type { Ref } from 'vue';
import { computed, nextTick, onUnmounted, ref, watchEffect } from 'vue';
import { useDebounceFn } from '@vueuse/core';

import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VFile from '@/components/ui/file/VFile.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VList from '@/components/ui/list/VList.vue';
import VLoader from '@/components/ui/loader/VLoader.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import { toByte } from '@/helpers';
import type { IListItem } from '@/types';
import type { IFileEntry, IServiceStorageProps } from './types';

const { context } = defineProps<IServiceStorageProps>();

const t = context.t;
const send = context.send;
const onDialog = context.onDialog ?? (() => undefined);
const filesApi = context.files;
const CMD = context.enums.CMD ?? {};

const mainMenu: IListItem<number>[] = [
  { name: t('upload'), value: 2 },
  { name: t('reload'), value: 3 },
  { name: t('format'), value: 4 },
];
const listMenu: IListItem<number>[] = [
  { name: t('download'), value: 1 },
  { name: t('remove'), value: 2 },
];

const isLoading = ref(false);
const path = ref(['root']);
const files: Ref<IFileEntry[]> = ref([]);
const fullPath = computed(() => `${path.value.join('/').replace('root', '')}/`);
const sortFiles = computed<IFileEntry[]>(() => [...files.value].sort((a, b) => ((a.isFile || 0) > (b.isFile || 0) ? 1 : -1)));

const getListMenu = (isDir: boolean) => listMenu.filter((item) => (isDir ? item.value !== 1 : true));
const isLast = (value: string[], index: number) => value.length > index + 1;

const unsubscribe = context.onFiles((file) => files.value.push(file));
onUnmounted(unsubscribe);

const onUpdate = () => {
  isLoading.value = true;
  files.value = [];
  send('FILES', { command: CMD.GET, name: fullPath.value });
  send('INFO');
};

const onUpload = async (uploaded: FileList | null) => {
  if (!filesApi) return;
  if (await filesApi.upload(uploaded, fullPath.value)) onUpdate();
};

const onDelete = async (name: string) => {
  if (!filesApi) return;
  const target = `${fullPath.value}${name}`;
  if (await filesApi.remove(target)) onUpdate();
  else onDialog({ value: true, message: 'Directory is not empty' });
};

const onFormat = async () => {
  if (!filesApi) return;
  if (await filesApi.format()) onUpdate();
};

const createLink = (name: string) => {
  filesApi?.download(`${fullPath.value}${name}`, name);
};

const onClickUpload = () => {
  const element = document.querySelector<HTMLInputElement>('input[type="file"]');
  element?.click();
};

const onPrev = (index: number) => {
  if (path.value.length > index + 1) {
    path.value = path.value.filter((_, i) => i < index + 1);
    nextTick(() => onUpdate());
  }
};

const onNext = (isDir: boolean | undefined, value: string) => {
  if (isDir) {
    path.value.push(value);
    onUpdate();
  }
};

const onEventService = (event: IListItem<number>) => {
  if (event.value === 2) onClickUpload();
  if (event.value === 3) onUpdate();
  if (event.value === 4) onSureFormat();
};

const onSureFormat = () => onDialog({ value: true, message: t('dialog.allDel'), callback: onFormat });

const onEventList = (name: string, event: IListItem<number>) => {
  if (event.value === 1) createLink(name);
  if (event.value === 2) onSureDelete(name);
};

const onSureDelete = (name: string) => {
  if (`${fullPath.value}${name}`.includes('www')) {
    onDialog({ value: true, message: t('dialog.wwwDir'), callback: () => onDelete(name) });
    return;
  }
  void onDelete(name);
};

const onLoad = useDebounceFn(() => {
  isLoading.value = false;
}, 300);

watchEffect(() => {
  onLoad();
});

send('FILES', { command: CMD.GET, name: fullPath.value });

</script>

<template>
  <div class="grid grid-cols-1 xl:grid-cols-2">
    <VCard :title="t('fb')" hover>
      <div class="flex items-center px-4 pb-2">
        <div class="flex flex-auto items-center gap-2 font-bold">
          <div
            v-for="(value, i) of path"
            :key="value"
            class="flex cursor-pointer items-center gap-2 text-gray-dark-25 last:cursor-default last:text-gray-dark-40 dark:text-gray-light-10 dark:last:text-white"
            @click="onPrev(i)"
          >
            <div>{{ value }}</div>

            <VIcon v-if="isLast(path, i)" name="arrow-right" class="h-5 w-4"></VIcon>
          </div>
        </div>

        <VFile multiple="multiple" @change="onUpload"></VFile>
      </div>

      <div class="relative min-h-[260px]">
        <VLoader v-if="isLoading" class="absolute left-1/2 top-1/2 text-cyan-main" />

        <VList v-slot="{ item: { name, size, isDir, isFile } }" :items="sortFiles">
          <div class="flex flex-auto items-center" @click="onNext(Boolean(isDir), name)">
            <div class="mr-4 text-gray-main">
              <VIcon v-if="isDir" name="folder" class="size-4"></VIcon>
              <VIcon v-else name="file" class="size-4"></VIcon>
            </div>

            <div>
              <div class="text-sm">{{ isDir ? `${name}` : name }}</div>

              <div v-if="isFile" class="text-xs text-gray-main">{{ toByte(size) }} ({{ size }})</div>
            </div>
          </div>

          <VSelect :items="getListMenu(Boolean(isDir))" @change="onEventList(name, $event)">
            <template #activator="{ on }">
              <VButton @click="on.click" variant="ghost">
                <VIcon name="more" class="size-5 rotate-90"></VIcon>
              </VButton>
            </template>
          </VSelect>
        </VList>
      </div>
    </VCard>

    <Teleport v-if="!context.inlineMenu" to="#device-slot">
      <VSelect :items="mainMenu" @change="onEventService">
        <template #activator="{ on }">
          <VButton type="icon" @click="on.click">
            <VIcon name="more" class="size-5 rotate-90"></VIcon>
          </VButton>
        </template>
      </VSelect>
    </Teleport>
    <div v-else class="flex justify-end">
      <VSelect :items="mainMenu" @change="onEventService">
        <template #activator="{ on }">
          <VButton size="sm" @click="on.click">
            {{ t('fb') }}
          </VButton>
        </template>
      </VSelect>
    </div>
  </div>
</template>
