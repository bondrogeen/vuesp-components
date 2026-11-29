<template>
  <div class="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 sm:grid-cols-[auto_minmax(0,1fr)_10rem_auto_auto] sm:gap-3">
    <button
      type="button"
      :disabled="disabled"
      class="flex size-8 shrink-0 items-center justify-center rounded-md text-gray-main transition-colors not-disabled:cursor-grab not-disabled:hover:bg-white/5 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-main/60 active:cursor-grabbing dark:not-disabled:hover:bg-white/10"
      aria-label="Переместить поле"
      title="Переместить"
    >
      <VIcon name="menu" :size="18" />
    </button>

    <span class="min-w-0 truncate font-mono text-sm text-gray-dark-30 dark:text-white" :title="fieldKey">{{ fieldKey }}</span>

    <div class="col-span-3 col-start-2 w-full sm:col-span-1 sm:col-start-3 sm:row-start-1">
      <slot name="type" :type :types :size :disabled :on-change="onTypeChange">
        <VSelect :model-value="selectedTypeName" :items="types" :size="size" :disabled="disabled" hide-message @change="onTypeChange" />
      </slot>
    </div>

    <VSwitch :model-value="enabled" :disabled="disabled" :size="size" class="justify-self-end sm:col-start-4 sm:row-start-1" @update:model-value="onToggle" />

    <VButton type="icon" :size="size" :disabled="disabled" class="justify-self-end sm:col-start-5 sm:row-start-1" aria-label="Удалить поле" title="Удалить" @click="emit('remove')">
      <VIcon name="trash" :size="16" />
    </VButton>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { IFieldTypeOption, IVFieldRowProps, IVFieldRowEmits } from '@/components/ui/field-list/types';
import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import VSelect from '@/components/ui/select/VSelect.vue';
import VSwitch from '@/components/ui/switch/VSwitch.vue';

const { fieldKey, type, types, enabled = false, disabled = false, size = 'md' } = defineProps<IVFieldRowProps>();

const emit = defineEmits<IVFieldRowEmits>();

const selectedTypeName = computed(() => types.find((item) => item.value === type)?.name ?? String(type));

const onToggle = (value: boolean) => emit('toggle', value);

const onTypeChange = (item: IFieldTypeOption) => emit('update:type', item.value);
</script>
