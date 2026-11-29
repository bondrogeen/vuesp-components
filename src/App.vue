<template>
  <div class="h-dvh overflow-y-auto scrollbar">
    <header class="glass-header sticky top-0 z-30 border-b">
      <div class="container mx-auto flex flex-wrap items-center gap-3 py-3">
        <VIconLogo class="h-7 shrink-0 text-cyan-main" />

        <div class="min-w-0 flex-auto">
          <h1 class="text-lg font-semibold uppercase text-gray-dark-40 dark:text-white">Vuesp Components</h1>
          <p class="text-xs text-gray-dark-25 dark:text-gray-main">Каталог компонентов кита</p>
        </div>

        <VSegmentedControl v-model="page" :items="pageItems" size="sm" class="order-last w-full justify-center sm:order-none sm:w-auto" />

        <VisionThemeToggle />
      </div>
    </header>

    <main class="container mx-auto py-6 sm:py-8">
      <KitShowcase v-if="page === 'catalog'" />

      <NewComponentsShowcase v-else />
    </main>

    <VToastHost />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

import VIconLogo from '@/components/ui/icon/VIconLogo.vue';
import VSegmentedControl from '@/components/ui/segmented-control/VSegmentedControl.vue';
import VToastHost from '@/components/ui/toast/VToastHost.vue';
import VisionThemeToggle from '@/components/ui/vision/VisionThemeToggle.vue';

import KitShowcase from '@/pages/kit/KitShowcase.vue';
import NewComponentsShowcase from '@/pages/kit/NewComponentsShowcase.vue';

const initialTab = new URLSearchParams(window.location.search).get('tab');
const page = ref<string | number>(initialTab === 'new' ? 'new' : 'catalog');
const pageItems = [
  { label: 'Каталог', value: 'catalog' },
  { label: 'Новые компоненты', value: 'new' },
];

watch(page, (value) => {
  const tab = value === 'new' ? 'new' : 'catalog';
  const url = new URL(window.location.href);
  url.searchParams.set('tab', tab);
  history.replaceState(null, '', url);
});
</script>
