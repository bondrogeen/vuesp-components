<template>
  <div>
    <slot name="header" />

    <ul v-if="items.length" :class="listClass">
      <li v-for="(item, index) in items" :key="itemKey(item)" :class="itemClass">
        <slot
          name="row"
          :item="item"
          :index="index"
          :expanded="isExpanded(item)"
          :expandable="isExpandable(item)"
          :toggle="() => toggle(item)"
          :panel-id="panelId(item)"
        >
          <div class="flex min-h-10 items-center gap-3 px-4 py-3">
            <slot name="title" :item="item" :index="index">{{ String(item) }}</slot>

            <div class="ml-auto flex items-center gap-2">
              <slot
                name="actions"
                :item="item"
                :index="index"
                :expanded="isExpanded(item)"
                :expandable="isExpandable(item)"
                :toggle="() => toggle(item)"
                :panel-id="panelId(item)"
              >
                <VButton
                  v-if="isExpandable(item)"
                  type="icon"
                  size="sm"
                  color="gray"
                  variant="ghost"
                  :aria-expanded="isExpanded(item)"
                  :aria-controls="panelId(item)"
                  @click.stop="toggle(item)"
                >
                  <VIcon
                    name="chevron-down"
                    class="size-5 transition-transform"
                    :class="{ 'rotate-180': isExpanded(item) }"
                  />
                </VButton>
              </slot>
            </div>
          </div>
        </slot>

        <div v-if="isExpanded(item)" :id="panelId(item)" :class="detailsClass">
          <slot
            name="details"
            :item="item"
            :index="index"
            :expanded="isExpanded(item)"
            :close="() => close(item)"
          />
        </div>
      </li>
    </ul>

    <slot v-else name="empty" />
    <slot name="footer" />
  </div>
</template>

<script setup lang="ts" generic="T">
import { computed, useId } from 'vue';

import VButton from '@/components/ui/button/VButton.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';
import type {
  IExpandableListEmits,
  IExpandableListProps,
  TExpandableKey,
} from '@/components/ui/expandable-list/types';

const {
  items,
  itemKey,
  expandable = () => true,
  modelValue = null,
  multiple = false,
  listClass = '',
  itemClass = '',
  detailsClass = '',
} = defineProps<IExpandableListProps<T>>();

const emit = defineEmits<IExpandableListEmits>();

defineSlots<{
  header?: () => unknown;
  row?: (props: {
    item: T;
    index: number;
    expanded: boolean;
    expandable: boolean;
    toggle: () => void;
    panelId: string;
  }) => unknown;
  title?: (props: { item: T; index: number }) => unknown;
  actions?: (props: {
    item: T;
    index: number;
    expanded: boolean;
    expandable: boolean;
    toggle: () => void;
    panelId: string;
  }) => unknown;
  details?: (props: {
    item: T;
    index: number;
    expanded: boolean;
    close: () => void;
  }) => unknown;
  empty?: () => unknown;
  footer?: () => unknown;
}>();

const uid = useId().replace(/:/g, '');

const expandedKeys = computed<TExpandableKey[]>(() => {
  if (modelValue === null || modelValue === undefined) return [];
  return Array.isArray(modelValue) ? modelValue : [modelValue];
});

const isExpanded = (item: T): boolean => expandedKeys.value.includes(itemKey(item));

const isExpandable = (item: T): boolean => Boolean(expandable(item));

const panelId = (item: T): string => {
  const key = String(itemKey(item)).replace(/[^a-zA-Z0-9_-]/g, '_');

  return `expandable-${uid}-${key}`;
};

const toggle = (item: T) => {
  if (!isExpandable(item)) return;

  const key = itemKey(item);

  if (multiple) {
    const next = isExpanded(item)
      ? expandedKeys.value.filter((value) => value !== key)
      : [...expandedKeys.value, key];

    emit('update:modelValue', next);
    return;
  }

  emit('update:modelValue', isExpanded(item) ? null : key);
};

const close = (item: T) => {
  if (!isExpanded(item)) return;

  const key = itemKey(item);

  if (multiple) {
    emit('update:modelValue', expandedKeys.value.filter((value) => value !== key));
    return;
  }

  emit('update:modelValue', null);
};
</script>
