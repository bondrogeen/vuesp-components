<template>
  <div class="flex flex-col gap-2">
    <template v-if="items.length">
      <VDragDrop v-if="draggable" :items="items" class="flex flex-col gap-2" @update:items="onReorder">
        <template #default="{ item }">
          <VFieldRow
            :id="item.id"
            :field-key="item.key"
            :type="item.type"
            :types="types"
            :enabled="item.enabled"
            :disabled="disabled"
            :size="size"
            @toggle="onToggle(item, $event)"
            @remove="onRemove(item)"
            @update:type="onType(item, $event)"
          >
            <template #type="slotProps">
              <slot name="type" v-bind="slotProps" />
            </template>
          </VFieldRow>
        </template>
      </VDragDrop>

      <template v-else>
        <VFieldRow
          v-for="item in items"
          :key="item.id"
          :id="item.id"
          :field-key="item.key"
          :type="item.type"
          :types="types"
          :enabled="item.enabled"
          :disabled="disabled"
          :size="size"
          @toggle="onToggle(item, $event)"
          @remove="onRemove(item)"
          @update:type="onType(item, $event)"
        >
          <template #type="slotProps">
            <slot name="type" v-bind="slotProps" />
          </template>
        </VFieldRow>
      </template>
    </template>

    <slot v-else name="empty">
      <VEmptyState title="Полей пока нет" description="Добавьте первое поле, чтобы начать настройку." icon="list-check" />
    </slot>

    <div v-if="$slots.add">
      <slot name="add"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { IFieldListItem, IVFieldListProps, IVFieldListEmits } from '@/components/ui/field-list/types';
import VDragDrop from '@/components/ui/drag-drop/VDragDrop.vue';
import VEmptyState from '@/components/ui/empty-state/VEmptyState.vue';
import VFieldRow from '@/components/ui/field-list/VFieldRow.vue';

const { items, types, draggable = false, disabled = false, size = 'md' } = defineProps<IVFieldListProps>();

const emit = defineEmits<IVFieldListEmits>();

const onToggle = (item: IFieldListItem, enabled: boolean) => emit('toggle', item.id, enabled);

const onRemove = (item: IFieldListItem) => emit('remove', item.id);

const onType = (item: IFieldListItem, value: string | number) => emit('update:type', item.id, value);

const onReorder = (nextItems: IFieldListItem[]) => emit('reorder', nextItems);
</script>
