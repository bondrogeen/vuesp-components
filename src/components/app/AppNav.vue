<template>
  <nav class="flex flex-col">
    <ul v-if="topItems.length" class="space-y-1">
      <AppNavItem
        v-for="item of topItems"
        :key="`${item.name}:${item.path ?? ''}`"
        :item="item"
        :level="0"
        :active-path="fullPath"
        :compact="compact"
        @select="onSelect"
      />
    </ul>

    <div
      v-if="topItems.length && groups.length"
      class="my-3 border-t border-gray-light-10/60 dark:border-white/10"
    ></div>

    <template v-if="groups.length">
      <div
        v-for="(group, index) of groups"
        :key="group.key ?? group.title"
        :class="compact && index ? 'mt-2 border-t border-gray-light-10/60 pt-2 dark:border-white/10' : index ? 'mt-3' : ''"
      >
        <button
          v-if="!compact"
          type="button"
          class="mb-1 flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-gray-main transition hover:text-gray-dark-25 dark:hover:text-gray-light-10"
          :aria-expanded="!isCollapsed(group)"
          @click="toggleGroup(group)"
        >
          <span>{{ group.title }}</span>
          <VIcon name="chevron-down" class="size-3.5 transition-transform" :class="isCollapsed(group) ? '-rotate-90' : ''" />
        </button>

        <div class="nav-collapse" :class="{ open: compact || !isCollapsed(group) }" :inert="!compact && isCollapsed(group)">
          <div>
            <ul class="space-y-1 pb-1">
              <AppNavItem
                v-for="item of group.items"
                :key="`${item.name}:${item.path ?? ''}`"
                :item="item"
                :level="0"
                :active-path="fullPath"
                :compact="compact"
                @select="onSelect"
              />
            </ul>
          </div>
        </div>
      </div>
    </template>
  </nav>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';

import VIcon from '@/components/ui/icon/VIcon.vue';
import AppNavItem from '@/components/app/AppNavItem.vue';
import type { IAppMenuGroup, IAppNavProps, IAppNavEmits } from '@/components/app/types';
import type { IMenuItem } from '@/types';

import { isMenuItemActive } from '@/helpers/app';

const { isSidebar = false, items = [], menu = [], groups = [], fullPath = '', storageKey = 'vuesp.nav.groups' } = defineProps<IAppNavProps>();

const emit = defineEmits<IAppNavEmits>();

const isDesktop = ref(false);
const collapsed = reactive<Record<string, boolean>>({});

const compact = computed(() => isSidebar && isDesktop.value);
const topItems = computed<IMenuItem[]>(() => (items.length ? items : menu));

const groupKey = (group: IAppMenuGroup): string => group.key ?? group.title;

const isCollapsed = (group: IAppMenuGroup): boolean => Boolean(collapsed[groupKey(group)]);

const syncActive = (): void => {
  for (const group of groups) {
    if (group.items.some(item => isMenuItemActive(item, fullPath))) {
      collapsed[groupKey(group)] = false;
    }
  }
};

const persist = (): void => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(collapsed));
  } catch {
    return;
  }
};

const toggleGroup = (group: IAppMenuGroup): void => {
  const key = groupKey(group);
  collapsed[key] = !collapsed[key];
  persist();
};

const updateViewport = (): void => {
  if (typeof window === 'undefined') return;
  isDesktop.value = window.matchMedia('(min-width: 1024px)').matches;
};

const onSelect = (): void => {
  if (!isDesktop.value) emit('sidebar', false);
};

const loadCollapsed = (): void => {
  const defaults: Record<string, boolean> = { services: true, settings: true };
  try {
    const raw = localStorage.getItem(storageKey);
    Object.assign(collapsed, raw ? { ...defaults, ...(JSON.parse(raw) as Record<string, boolean>) } : defaults);
  } catch {
    Object.assign(collapsed, defaults);
  }
  syncActive();
};

watch(() => fullPath, syncActive);
watch(() => groups, syncActive, { deep: true });

onMounted(() => {
  updateViewport();
  loadCollapsed();
  window.addEventListener('resize', updateViewport, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('resize', updateViewport);
});
</script>

<style scoped>
/* Анимация раскрытия групп через grid-template-rows: Tailwind-утилитами
   её не выразить, поэтому оставлен минимальный scoped CSS. */
.nav-collapse {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.nav-collapse.open {
  grid-template-rows: 1fr;
}

.nav-collapse > * {
  min-height: 0;
  overflow: hidden;
}
</style>
