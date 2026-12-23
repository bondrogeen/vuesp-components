<script setup lang="ts">
import type { IStorageFolder, IStorageMoveDialogEmits, IStorageMoveDialogProps } from './types';

import { computed, ref, watch } from 'vue';

import VButton from '@/components/ui/button/VButton.vue';
import VDialog from '@/components/ui/dialog/VDialog.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VList from '@/components/ui/list/VList.vue';
import VLoader from '@/components/ui/loader/VLoader.vue';

const props = defineProps<IStorageMoveDialogProps>();
const emit = defineEmits<IStorageMoveDialogEmits>();

const currentPath = ref<string[]>([]);
const folders = ref<IStorageFolder[]>([]);
const loading = ref(false);
let sequence = 0;

const segments = computed(() => currentPath.value.slice(1));

const isInside = (base: readonly string[], target: readonly string[]): boolean =>
  base.length <= target.length && base.every((segment, index) => target[index] === segment);

const isExcluded = (target: readonly string[]): boolean =>
  props.excludedPaths.some((base) => isInside(base, target));

const visibleFolders = computed(() => folders.value.filter((folder) => !isExcluded(folder.path)));

const canSubmit = computed(() => currentPath.value.length > 0 && !isExcluded(currentPath.value));

const load = async (target: string[]) => {
  const token = ++sequence;
  currentPath.value = [...target];
  folders.value = [];
  loading.value = true;
  try {
    const list = await props.listFolders([...target]);
    if (token === sequence) folders.value = list;
  } catch (error) {
    console.warn('[StorageMoveDialog] failed to load folders', error);
    if (token === sequence) folders.value = [];
  } finally {
    if (token === sequence) loading.value = false;
  }
};

const start = () => {
  const initial = props.initialPath.length ? props.initialPath : props.rootPath;
  const target = isExcluded(initial) ? props.rootPath : initial;
  void load(target);
};

watch(
  () => props.open,
  (open) => {
    if (open) start();
  },
  { immediate: true },
);

const close = () => emit('close');

const navigateTo = (index: number) => {
  if (index < 0 || index >= currentPath.value.length) return;
  void load(currentPath.value.slice(0, index + 1));
};

const onFolderClick = (folder: IStorageFolder) => {
  if (isExcluded(folder.path)) return;
  void load(folder.path);
};

const submit = () => {
  if (!canSubmit.value || loading.value) return;
  emit('submit', [...currentPath.value]);
};
</script>

<template>
  <VDialog v-if="open" size="sm" :title="title" @close="close">
    <div class="space-y-4">
      <div class="flex min-h-8 min-w-0 flex-wrap items-center gap-2 text-sm font-bold">
        <button
          type="button"
          class="inline-flex shrink-0 cursor-pointer items-center border-0 bg-transparent p-1 text-gray-main transition-colors hover:text-black dark:hover:text-white"
          :title="rootLabel"
          :aria-label="rootLabel"
          @click="navigateTo(0)"
        >
          <VIcon name="folder" class="size-4"></VIcon>
          <span class="ml-1">{{ rootLabel }}</span>
        </button>

        <template v-for="(segment, index) of segments" :key="`${index}-${segment}`">
          <span class="shrink-0 text-gray-dark-25 dark:text-gray-main">/</span>
          <button
            type="button"
            class="min-w-0 max-w-40 cursor-pointer truncate border-0 bg-transparent p-1 text-gray-dark-25 transition-colors hover:text-black dark:text-gray-light-10 dark:hover:text-white"
            :title="segment"
            :aria-label="segment"
            @click="navigateTo(index + 1)"
          >
            {{ segment }}
          </button>
        </template>
      </div>

      <div class="relative max-h-80 min-h-40 overflow-y-auto rounded-lg border border-gray-light-10/70 scrollbar dark:border-white/10">
        <VLoader v-if="loading" class="absolute left-1/2 top-1/2 text-cyan-main" />

        <VList
          v-if="visibleFolders.length"
          v-slot="{ item: folder }"
          :items="visibleFolders"
          plain
          @click="onFolderClick"
        >
          <div class="flex min-w-0 flex-1 items-center gap-2">
            <VIcon name="folder" class="size-4 shrink-0 text-gray-main"></VIcon>
            <span class="truncate text-sm" :title="folder.name">{{ folder.name }}</span>
          </div>
        </VList>

        <div
          v-if="!loading && !visibleFolders.length"
          class="flex min-h-40 items-center justify-center px-4 text-sm text-gray-main"
        >
          {{ emptyText }}
        </div>
      </div>

      <div class="flex justify-end gap-3">
        <VButton variant="soft" @click="close">{{ cancelText }}</VButton>
        <VButton color="blue" :disabled="!canSubmit || loading" @click="submit">
          {{ confirmText }}
        </VButton>
      </div>
    </div>
  </VDialog>
</template>
