<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import VButton from '@/components/ui/button/VButton.vue';
import VDialog from '@/components/ui/dialog/VDialog.vue';
import VTextField from '@/components/ui/text-field/VTextField.vue';

import type { IStorageFolderDialogEmits, IStorageFolderDialogProps } from './types';

const props = defineProps<IStorageFolderDialogProps>();
const emit = defineEmits<IStorageFolderDialogEmits>();

const name = ref('');
const creating = ref(false);

const canSubmit = computed(() => !creating.value && name.value.trim().length > 0 && !name.value.includes('/'));

watch(
  () => props.open,
  (open) => {
    if (open) name.value = '';
  },
);

const close = () => {
  if (!creating.value) emit('close');
};

const onSubmit = async () => {
  if (!canSubmit.value) return;
  creating.value = true;
  const ok = await props.submit(name.value.trim());
  creating.value = false;
  if (ok) emit('close');
};
</script>

<template>
  <VDialog v-if="open" size="sm" :title="title" @close="close">
    <div class="space-y-4">
      <VTextField v-model="name" :label="label" @enter="onSubmit" />

      <div class="flex justify-end gap-3">
        <VButton variant="soft" @click="close">{{ cancelText }}</VButton>
        <VButton color="blue" :disabled="!canSubmit" @click="onSubmit">
          {{ submitText }}
        </VButton>
      </div>
    </div>
  </VDialog>
</template>
