<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';

import VButton from '@/components/ui/button/VButton.vue';
import VCard from '@/components/ui/card/VCard.vue';
import VIcon from '@/components/ui/icon/VIcon.vue';

import { useWidgetSize } from '../composables/useWidgetSize';
import type { TWidgetSizeClass } from '../types';
import WidgetPager from './WidgetPager.vue';
import type { IWidgetSettingsEmits, IWidgetShellProps } from './types';

defineOptions({ inheritAttrs: false });

const {
  title = '',
  subtitle = '',
  icon = '',
  pages = [],
  variant = 'glass',
  tone = 'default',
  showHeader,
  editable = false,
  size: sizeOverride,
  pagerLabel = '',
  settingsLabel = '',
} = defineProps<IWidgetShellProps>();

const page = defineModel<string>('page', { default: '' });

const emit = defineEmits<IWidgetSettingsEmits>();

const root = useTemplateRef<HTMLElement>('root');
const { size: measuredSize } = useWidgetSize(root);

const size = computed<TWidgetSizeClass>(() => sizeOverride ?? measuredSize.value);
const activePage = computed(() => page.value || pages[0]?.id || '');
const isHeaderVisible = computed(() => showHeader ?? Boolean(title || subtitle || pages.length > 1));

const bodyClass = computed(() => (size.value === 'xs' ? 'p-2' : size.value === 'sm' ? 'p-3' : 'p-4'));

const onPageChange = (value: string) => {
  page.value = value;
};
</script>

<template>
  <div ref="root" class="h-full min-h-0">
    <VCard
      :variant="variant"
      :tone="tone"
      padding="none"
      class="widget-shell-card flex h-full min-h-0 flex-col overflow-hidden"
      v-bind="$attrs"
    >
      <header
        v-if="isHeaderVisible"
        class="flex shrink-0 items-start justify-between gap-2 px-3 pt-3 sm:px-4 sm:pt-4"
        :class="{ 'cursor-grab active:cursor-grabbing': editable }"
        data-widget-drag
      >
        <div class="flex min-w-0 items-center gap-2">
          <VIcon v-if="icon && size !== 'xs'" :name="icon" class="size-4 shrink-0 text-cyan-main" />
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold">{{ title }}</p>
            <p
              v-if="subtitle && size !== 'xs' && size !== 'sm'"
              class="truncate text-xs text-gray-dark-25 dark:text-gray-main"
            >
              {{ subtitle }}
            </p>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <slot name="actions" />
          <WidgetPager
            v-if="pages.length > 1 && size !== 'xs'"
            :pages="pages"
            :model-value="activePage"
            :label="pagerLabel"
            @update:model-value="onPageChange"
          />

          <VButton
            v-if="editable"
            type="icon"
            size="xs"
            variant="soft"
            color="gray"
            :aria-label="settingsLabel"
            :title="settingsLabel"
            @click="emit('settings')"
          >
            <VIcon name="settings" class="size-3.5" />
          </VButton>
        </div>
      </header>

      <div class="min-h-0 flex-1 overflow-auto" :class="bodyClass">
        <slot :page="activePage" :size="size" />
      </div>
    </VCard>
  </div>
</template>

