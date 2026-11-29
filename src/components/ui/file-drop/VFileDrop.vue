<template>
  <div class="w-full">
    <div
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-disabled="disabled || undefined"
      class="rounded-xl border-2 border-dashed p-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60"
      :class="[
        isDragover ? 'border-cyan-main bg-cyan-main/10' : 'border-gray-light-10/70 dark:border-white/15',
        disabled ? 'pointer-events-none opacity-40' : 'cursor-pointer hover:border-cyan-main/60',
      ]"
      @click="openPicker"
      @keydown="onKeydown"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <span class="mx-auto flex size-12 items-center justify-center rounded-full bg-cyan-main/10 text-cyan-main">
        <VIcon name="upload" :size="24" />
      </span>

      <slot>
        <p class="mt-3 text-sm font-medium text-gray-dark-30 dark:text-white">Перетащите файлы сюда</p>
        <p class="mt-1 text-xs text-gray-dark-25 dark:text-gray-main">
          или нажмите, чтобы выбрать
          <template v-if="maxSize !== undefined"> · не больше {{ formatBytes(maxSize) }}</template>
        </p>
      </slot>

      <VButton color="cyan" variant="soft" size="sm" class="mt-4" :disabled="disabled" @click.stop="openPicker">
        <VIcon name="upload" :size="16" />
        Выбрать файл
      </VButton>

      <input
        ref="input"
        type="file"
        class="hidden"
        :accept="accept || undefined"
        :multiple="multiple"
        :disabled="disabled"
        @change="onInputChange"
      />
    </div>

    <ul v-if="files.length" class="mt-3 space-y-2">
      <li
        v-for="(file, index) in files"
        :key="`${file.name}-${file.lastModified}-${index}`"
        class="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2 dark:bg-white/10"
      >
        <VIcon name="file" :size="16" class="shrink-0 text-cyan-main" />

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm text-gray-dark-30 dark:text-white">{{ file.name }}</p>
          <p class="text-xs text-gray-dark-25 dark:text-gray-main">{{ formatBytes(file.size) }}</p>
        </div>

        <VButton type="icon" size="sm" aria-label="Удалить файл" title="Удалить файл" @click="removeFile(index)">
          <VIcon name="close" :size="14" />
        </VButton>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';

import type { IVFileDropProps, IVFileDropEmits } from '@/components/ui/file-drop/types';
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

const { accept = '', multiple = false, disabled = false, maxSize } = defineProps<IVFileDropProps>();

const emit = defineEmits<IVFileDropEmits>();

const input = useTemplateRef<HTMLInputElement>('input');

const files = ref<File[]>([]);
const isDragover = ref(false);

const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;

  return `${exponent === 0 ? Math.round(value) : value.toFixed(1).replace(/\.0$/, '')} ${units[exponent]}`;
};

const matchesAccept = (file: File): boolean => {
  if (!accept) return true;

  return accept.split(',').some((rule) => {
    const token = rule.trim().toLowerCase();

    if (!token) return false;
    if (token.startsWith('.')) return file.name.toLowerCase().endsWith(token);
    if (token.endsWith('/*')) return file.type.toLowerCase().startsWith(token.slice(0, -1));

    return file.type.toLowerCase() === token;
  });
};

const toFileList = (items: File[]): FileList => {
  const transfer = new DataTransfer();
  items.forEach((file) => transfer.items.add(file));

  return transfer.files;
};

const addFiles = (list: FileList) => {
  if (disabled) return;

  const valid: File[] = [];

  Array.from(list).forEach((file) => {
    if (!matchesAccept(file)) {
      emit('error', 'type');
      return;
    }

    if (maxSize !== undefined && file.size > maxSize) {
      emit('error', 'size');
      return;
    }

    valid.push(file);
  });

  if (!valid.length) return;

  files.value = multiple ? [...files.value, ...valid] : valid.slice(0, 1);
  emit('change', toFileList(files.value));
};

const removeFile = (index: number) => {
  files.value = files.value.filter((_, itemIndex) => itemIndex !== index);
  emit('change', toFileList(files.value));
};

const openPicker = () => {
  if (disabled) return;

  input.value?.click();
};

const onInputChange = (event: Event) => {
  const target = event.target as HTMLInputElement;

  if (target.files?.length) addFiles(target.files);

  target.value = '';
};

const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;

  event.preventDefault();
  openPicker();
};

const onDragEnter = () => {
  if (!disabled) isDragover.value = true;
};

const onDragOver = () => {
  if (!disabled) isDragover.value = true;
};

const onDragLeave = () => {
  isDragover.value = false;
};

const onDrop = (event: DragEvent) => {
  isDragover.value = false;

  if (disabled) return;

  const dropped = event.dataTransfer?.files;

  if (dropped?.length) addFiles(dropped);
};
</script>
