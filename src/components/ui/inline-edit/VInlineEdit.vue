<template>
  <div class="min-w-0">
    <button
      v-if="!editing"
      type="button"
      :disabled="disabled"
      class="group inline-flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1 text-left text-sm transition-colors not-disabled:cursor-pointer not-disabled:hover:bg-white/5 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60 dark:not-disabled:hover:bg-white/10"
      @click="startEdit"
    >
      <span class="min-w-0 flex-1 truncate" :class="modelValue ? 'text-gray-dark-30 dark:text-white' : 'text-gray-main'">{{ modelValue || placeholder }}</span>
      <VIcon name="edit" :size="16" class="shrink-0 text-gray-main opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
    </button>

    <div v-else ref="editor" class="min-w-0">
      <VTextField v-model="draft" :placeholder="placeholder" :disabled="disabled" hide-message @keydown.enter.prevent="save" @keydown.esc.prevent="cancel" @blur="onBlur" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from 'vue';

import type { IVInlineEditProps, IVInlineEditEmits } from '@/components/ui/inline-edit/types';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VTextField from '@/components/ui/text-field/VTextField.vue';

const { modelValue = '', placeholder = '', disabled = false } = defineProps<IVInlineEditProps>();

const emit = defineEmits<IVInlineEditEmits>();

const editor = useTemplateRef<HTMLElement>('editor');

const editing = ref(false);
const draft = ref(modelValue);
const cancelling = ref(false);

watch(
  () => modelValue,
  (value) => {
    if (!editing.value) draft.value = value;
  }
);

const startEdit = () => {
  if (disabled) return;

  draft.value = modelValue;
  editing.value = true;

  nextTick(() => editor.value?.querySelector('input')?.focus());
};

const save = () => {
  if (!editing.value) return;

  const value = draft.value.trim();

  editing.value = false;

  if (!value) {
    draft.value = modelValue;
    return;
  }

  draft.value = value;

  if (value !== modelValue) emit('update:modelValue', value);
};

const cancel = () => {
  if (!editing.value) return;

  cancelling.value = true;
  editing.value = false;
  draft.value = modelValue;
  emit('cancel');

  nextTick(() => {
    cancelling.value = false;
  });
};

const onBlur = () => {
  if (!cancelling.value) save();
};
</script>
