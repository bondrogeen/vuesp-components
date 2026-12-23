<script setup lang="ts">
import type { IListItem } from '@/types/components';
import type { IStorageCardLabels, IStorageCardProps, IStorageFile, TStorageCardAction } from './types';

import { computed, nextTick, ref, watch } from 'vue';

import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VCheckbox from '@/components/ui/checkbox/VCheckbox.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VList from '@/components/ui/list/VList.vue';
import VLoader from '@/components/ui/loader/VLoader.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import { formatSize } from '@/helpers/general';

import StorageFolderDialog from './StorageFolderDialog.vue';
import StorageMoveDialog from './StorageMoveDialog.vue';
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
const selection = computed(() => props.browser.selection.value);
const selectedFiles = computed(() => props.browser.selectedFiles.value);

const segments = computed(() => path.value.slice(1));

const sortedFiles = computed(() =>
  [...files.value].sort((a, b) => (a.isDir === b.isDir ? a.name.localeCompare(b.name) : a.isDir ? -1 : 1)),
);

const mainMenu = computed<IListItem<TStorageCardAction>[]>(() => [
  ...props.browser.mainMenu.value,
  { name: text.value.select, value: 'select' },
]);

const selectMode = ref(false);
const anchorName = ref<string | null>(null);
const dragOver = ref(false);
const dragTarget = ref<string | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);
const folderOpen = ref(false);
const moveOpen = ref(false);
const listEl = ref<HTMLElement | null>(null);

const isSelected = (file: IStorageFile) => selection.value.includes(file.name);

const selectedCount = computed(() => selectedFiles.value.length);
const selectedFileCount = computed(() => selectedFiles.value.filter((file) => file.isFile).length);
const canDownload = computed(() => selectedFileCount.value > 0);
const allSelected = computed(
  () => sortedFiles.value.length > 0 && sortedFiles.value.every((file) => isSelected(file)),
);
const showBulkPanel = computed(() => selectMode.value || selectedCount.value > 0);
const selectedText = computed(() => text.value.selected.replace('{count}', String(selectedCount.value)));

const excludedPaths = computed(() =>
  selectedFiles.value.filter((file) => file.isDir).map((file) => [...path.value, file.name]),
);
const rootPath = computed(() => (path.value.length ? [path.value[0]] : []));

watch(
  () => path.value.join('/'),
  async () => {
    anchorName.value = null;
    selectMode.value = false;
    props.browser.clearSelection();
    await nextTick();
    listEl.value?.scrollTo({ top: 0 });
  },
);

const onFileInput = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const list = input.files;
  if (list?.length) void props.browser.upload(list);
  input.value = '';
};

const onMainAction = ({ value }: IListItem<TStorageCardAction>) => {
  if (value === 'select') {
    selectMode.value = true;
    anchorName.value = null;
    return;
  }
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

const onFileAction = (file: IStorageFile, { value }: IListItem<TStorageCardAction>) => {
  if (value === 'select') return;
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

const onToggleFile = (file: IStorageFile, selected: boolean) => {
  anchorName.value = file.name;
  props.browser.toggleSelect(file, selected);
};

const selectRangeTo = (file: IStorageFile) => {
  const names = sortedFiles.value.map((item) => item.name);
  const toIndex = names.indexOf(file.name);
  const fromIndex = anchorName.value ? names.indexOf(anchorName.value) : -1;
  if (toIndex < 0 || fromIndex < 0) {
    anchorName.value = file.name;
    props.browser.toggleSelect(file, true);
    return;
  }
  const first = Math.min(fromIndex, toIndex);
  const last = Math.max(fromIndex, toIndex);
  props.browser.clearSelection();
  for (const item of sortedFiles.value.slice(first, last + 1)) {
    props.browser.toggleSelect(item, true);
  }
};

const onSelectAll = (checked: boolean) => {
  anchorName.value = null;
  if (checked) props.browser.selectAll();
  else props.browser.clearSelection();
};

const onClearSelection = () => {
  anchorName.value = null;
  selectMode.value = false;
  props.browser.clearSelection();
};

const onRowClick = (file: IStorageFile, event: MouseEvent) => {
  if (selectMode.value) {
    if (event.shiftKey) selectRangeTo(file);
    else onToggleFile(file, !isSelected(file));
    return;
  }
  if (event.shiftKey) {
    if (!anchorName.value) anchorName.value = file.name;
    selectRangeTo(file);
    return;
  }
  if (event.ctrlKey || event.metaKey) {
    onToggleFile(file, !isSelected(file));
    return;
  }
  props.browser.open(file);
};

const onDownload = () => {
  if (!canDownload.value) return;
  void props.browser.downloadSelected();
};

const onMove = () => {
  moveOpen.value = true;
};

const onMoveSubmit = async (targetPath: string[]) => {
  moveOpen.value = false;
  await props.browser.moveSelected(targetPath);
};

const onRemove = () => {
  void props.browser.removeSelected();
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

        <div class="flex shrink-0 items-center gap-2">
          <slot name="header-extra"></slot>

          <VSelect :items="mainMenu" @change="onMainAction">
            <template #activator="{ on }">
              <VButton
                type="icon"
                variant="ghost"
                :title="text.more"
                :aria-label="text.more"
                @click="on.click"
              >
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

      <div class="mb-2 flex flex-wrap items-center gap-2">
        <VCheckbox
          :model-value="allSelected"
          :disabled="!sortedFiles.length"
          @update:model-value="onSelectAll"
        >
          {{ allSelected ? text.clearSelection : text.selectAll }}
        </VCheckbox>

        <template v-if="showBulkPanel">
          <span class="text-sm text-gray-main">{{ selectedText }}</span>

          <div class="ml-auto flex flex-wrap items-center gap-2">
            <VButton
              size="sm"
              color="cyan"
              variant="soft"
              :disabled="!canDownload"
              :title="text.download"
              @click="onDownload"
            >
              {{ text.download }}
            </VButton>

            <VButton
              size="sm"
              color="blue"
              variant="soft"
              :title="text.move"
              @click="onMove"
            >
              {{ text.move }}
            </VButton>

            <VButton
              size="sm"
              color="red"
              variant="soft"
              :title="text.remove"
              @click="onRemove"
            >
              {{ text.remove }}
            </VButton>

            <VButton
              size="sm"
              variant="ghost"
              :title="text.clearSelection"
              @click="onClearSelection"
            >
              {{ text.clearSelection }}
            </VButton>
          </div>
        </template>
      </div>

      <div class="relative" :style="{ height: '60dvh', minHeight: props.minHeight }">
        <VLoader v-if="loading" class="absolute left-1/2 top-1/2 z-10 text-cyan-main" />

        <div ref="listEl" class="h-full overflow-y-auto scrollbar">
          <VList v-slot="{ item: file }" :items="sortedFiles">
            <div
              class="flex min-w-0 flex-1 items-center rounded-md transition-shadow"
              :class="[
                file.isDir && dragTarget === file.name ? 'ring-2 ring-cyan-400/70' : '',
                isSelected(file) ? 'bg-cyan-main/10' : '',
              ]"
              draggable="true"
              @click="onRowClick(file, $event)"
              @dragstart="props.browser.dragStart($event, file)"
              @dragover="onRowDragOver(file, $event)"
              @dragleave="onRowDragLeave(file)"
              @drop="onRowDrop(file, $event)"
            >
              <div class="mr-2 shrink-0" @click.stop>
                <VCheckbox
                  :model-value="isSelected(file)"
                  @update:model-value="onToggleFile(file, $event)"
                >
                  <span class="sr-only">{{ file.name }}</span>
                </VCheckbox>
              </div>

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
                  <VButton
                    variant="ghost"
                    :title="text.more"
                    :aria-label="text.more"
                    @click="on.click"
                  >
                    <VIcon name="more" class="size-5 rotate-90"></VIcon>
                  </VButton>
                </template>
              </VSelect>
            </div>
          </VList>
        </div>

        <div
          v-if="!loading && !sortedFiles.length"
          class="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-gray-main"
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

    <StorageMoveDialog
      :open="moveOpen"
      :title="text.moveTitle"
      :confirm-text="text.moveConfirm"
      :cancel-text="text.cancelMove"
      :empty-text="text.moveEmpty"
      :root-label="text.root"
      :root-path="rootPath"
      :initial-path="path"
      :excluded-paths="excludedPaths"
      :list-folders="props.browser.listFolders"
      @close="moveOpen = false"
      @submit="onMoveSubmit"
    />
  </div>
</template>
