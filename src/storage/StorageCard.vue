<script setup lang="ts">
import type { IListItem } from '@/types/components';
import type { IStorageCardLabels, IStorageCardProps, IStorageFile, TStorageAction } from './types';

import { computed, ref } from 'vue';

import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VList from '@/components/ui/list/VList.vue';
import VLoader from '@/components/ui/loader/VLoader.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import { formatSize } from '@/helpers/general';

import StorageFolderDialog from './StorageFolderDialog.vue';
import { storageCardLabels } from './labels';

const props = withDefaults(defineProps<IStorageCardProps>(), {
  minHeight: '260px',
  locale: 'ru',
});

const text = computed<IStorageCardLabels>(() => ({
  ...storageCardLabels(props.locale),
  ...props.labels,
}));

const title = computed(() => props.browser.title.value);
const path = computed(() => props.browser.path.value);
const files = computed(() => props.browser.files.value);
const loading = computed(() => props.browser.loading.value);
const emptyText = computed(() => props.browser.emptyText.value);
const used = computed(() => props.browser.used.value);
const total = computed(() => props.browser.total.value);
const mainMenu = computed(() => props.browser.mainMenu.value);

const segments = computed(() => path.value.slice(1));

const sortedFiles = computed(() =>
  [...files.value].sort((a, b) => (a.isDir === b.isDir ? a.name.localeCompare(b.name) : a.isDir ? -1 : 1)),
);

const dragOver = ref(false);
const dragTarget = ref<string | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);
const folderOpen = ref(false);

const onFileInput = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const list = input.files;
  if (list?.length) void props.browser.upload(list);
  input.value = '';
};

const onMainAction = ({ value }: IListItem<TStorageAction>) => {
  if (value === 'upload') {
    fileInput.value?.click();
    return;
  }
  if (value === 'mkdir') {
    folderOpen.value = true;
    return;
  }
  void props.browser.action(value);
};

const onFileAction = (file: IStorageFile, { value }: IListItem<TStorageAction>) => {
  void props.browser.fileAction(file, value);
};

const onDrop = async (event: DragEvent) => {
  dragOver.value = false;
  dragTarget.value = null;
  await props.browser.drop(event);
};

const onRowDragOver = (file: IStorageFile, event: DragEvent) => {
  if (!file.isDir) return;
  event.preventDefault();
  event.stopPropagation();
  dragOver.value = false;
  dragTarget.value = file.name;
};

const onRowDragLeave = (file: IStorageFile) => {
  if (dragTarget.value === file.name) dragTarget.value = null;
};

const onRowDrop = async (file: IStorageFile, event: DragEvent) => {
  if (!file.isDir) return;
  event.preventDefault();
  event.stopPropagation();
  dragTarget.value = null;
  await props.browser.drop(event, file);
};
</script>

<template>
  <div
    class="relative rounded-xl transition-shadow"
    :id="`storage-${browser.source}`"
    :class="dragOver ? 'ring-2 ring-cyan-400/70' : ''"
    @dragover.prevent="dragOver = true"
    @dragleave="dragOver = false"
    @drop.prevent="onDrop"
  >
    <VCard hover>
      <div class="flex items-center justify-between gap-3">
        <h3 class="min-w-0 text-lg font-semibold text-gray-dark-30 dark:text-white">{{ title }}</h3>

        <div class="flex shrink-0 items-center gap-1.5">
          <slot name="header-extra"></slot>

          <VSelect :items="mainMenu" @change="onMainAction">
            <template #activator="{ on }">
              <VButton type="icon" variant="ghost" @click="on.click">
                <VIcon name="more" class="size-5 rotate-90"></VIcon>
              </VButton>
            </template>
          </VSelect>
        </div>
      </div>

      <div class="mb-2 flex min-h-8 items-center gap-2">
        <div class="flex min-w-0 flex-auto items-center overflow-hidden whitespace-nowrap text-sm font-bold">
          <button
            type="button"
            class="mr-1 inline-flex shrink-0 cursor-pointer items-center border-0 bg-transparent p-1 text-gray-main transition-colors hover:text-black dark:hover:text-white"
            :title="text.root"
            :aria-label="text.root"
            @click="props.browser.navigate(0)"
          >
            <VIcon name="folder" class="size-4"></VIcon>
          </button>

          <div
            class="shrink-0"
            :class="
              path.length > 1
                ? 'cursor-pointer text-gray-dark-25 transition-colors hover:text-black dark:text-gray-light-10 dark:hover:text-white'
                : 'cursor-default text-gray-dark-25 dark:text-gray-light-10'
            "
            @click="props.browser.navigate(0)"
          >
            /
          </div>

          <template v-for="(segment, index) of segments" :key="`${index}-${segment}`">
            <div
              class="min-w-0 max-w-40 truncate"
              :class="
                index === segments.length - 1
                  ? 'cursor-default text-gray-dark-25 dark:text-gray-light-10'
                  : 'cursor-pointer text-gray-dark-25 transition-colors hover:text-black dark:text-gray-light-10 dark:hover:text-white'
              "
              :title="segment"
              @click="props.browser.navigate(index + 1)"
            >
              {{ segment }}
            </div>

            <div class="shrink-0 text-gray-dark-25 dark:text-gray-main">/</div>
          </template>
        </div>
      </div>

      <div class="relative" :style="{ minHeight }">
        <VLoader v-if="loading" class="absolute left-1/2 top-1/2 text-cyan-main" />

        <VList v-slot="{ item: file }" :items="sortedFiles">
          <div
            class="flex min-w-0 flex-1 items-center rounded-md transition-shadow"
            :class="file.isDir && dragTarget === file.name ? 'ring-2 ring-cyan-400/70' : ''"
            draggable="true"
            @click="props.browser.open(file)"
            @dragstart="props.browser.dragStart($event, file)"
            @dragover="onRowDragOver(file, $event)"
            @dragleave="onRowDragLeave(file)"
            @drop="onRowDrop(file, $event)"
          >
            <div class="mr-4 text-gray-main">
              <VIcon :name="file.isDir ? 'folder' : 'file'" class="size-4"></VIcon>
            </div>

            <div class="min-w-0">
              <div class="truncate text-sm" :title="file.name">{{ file.name }}</div>

              <div v-if="file.isFile" class="truncate text-xs text-gray-main">
                {{ formatSize(file.size) }} ({{ file.size }})
              </div>
            </div>
          </div>

          <div class="shrink-0">
            <VSelect :items="props.browser.fileMenu(file)" @change="onFileAction(file, $event)">
              <template #activator="{ on }">
                <VButton variant="ghost" @click="on.click">
                  <VIcon name="more" class="size-5 rotate-90"></VIcon>
                </VButton>
              </template>
            </VSelect>
          </div>
        </VList>

        <div
          v-if="!loading && !sortedFiles.length"
          class="absolute inset-0 flex items-center justify-center text-sm text-gray-main"
        >
          {{ emptyText }}
        </div>
      </div>

      <div class="mt-2 flex justify-end text-xs text-gray-main">
        {{ formatSize(used) }} / {{ formatSize(total) }}
      </div>
    </VCard>

    <input ref="fileInput" type="file" multiple class="hidden" @change="onFileInput" />

    <StorageFolderDialog
      :open="folderOpen"
      :title="text.createFolder"
      :label="text.folderName"
      :cancel-text="text.cancel"
      :submit-text="text.add"
      :submit="props.browser.createFolder"
      @close="folderOpen = false"
    />
  </div>
</template>
