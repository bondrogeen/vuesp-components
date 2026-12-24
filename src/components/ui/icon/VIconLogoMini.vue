<script lang="ts">
let seq = 0;
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

import type { IVIconLogoMiniProps } from './types';

const { mono = false } = defineProps<IVIconLogoMiniProps>();

const gradientId = `vuesp-logo-mini-v-${++seq}`;
const isDark = () => (typeof document === 'undefined' ? true : !document.documentElement.classList.contains('light'));
const dark = ref(isDark());
const ink = computed(() => (dark.value ? '#ffffff' : '#000000'));
const gray = computed(() => (dark.value ? '#7a8398' : '#8c8c8c'));
let observer: MutationObserver | null = null;

onMounted(() => {
  dark.value = isDark();
  observer = new MutationObserver(() => { dark.value = isDark(); });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <svg viewBox="0 0 60.48 60.48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient :id="gradientId" x1="0" y1="0" :x2="mono ? 0 : 1" :y2="mono ? 1 : 0">
        <template v-if="mono">
          <stop :stop-color="ink" offset="0" />
          <stop :stop-color="ink" offset="0.5" />
          <stop :stop-color="gray" offset="1" />
        </template>
        <template v-else>
          <stop :stop-color="dark ? '#a8e6fb' : '#0b1538'" offset="0" />
          <stop :stop-color="dark ? '#a8e6fb' : '#0b1538'" offset="0.5" />
          <stop stop-color="#28b7f0" offset="0.5" />
          <stop stop-color="#28b7f0" offset="1" />
        </template>
      </linearGradient>
    </defs>
    <path d="M0 0 L19.845 0 L30.24 20.79 L40.635 0 L60.48 0 L30.24 60.48 Z" :fill="'url(#' + gradientId + ')'" />
  </svg>
</template>
