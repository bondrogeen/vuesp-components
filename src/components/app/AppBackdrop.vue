<template>
  <!-- Глобальный декоративный слой: виден на всех страницах. -->
  <div aria-hidden="true" class="app-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden" :class="`app-backdrop--${variant}`">
    <span class="app-backdrop__dot absolute left-[8%] top-[22%] size-1 rounded-full"></span>
    <span class="app-backdrop__dot absolute left-[62%] top-[12%] size-2 rounded-full" style="animation-delay: 1.4s"></span>
    <span class="app-backdrop__dot absolute left-[78%] top-[68%] size-1 rounded-full" style="animation-delay: 2.8s"></span>
    <span class="app-backdrop__dot absolute left-[24%] top-[82%] size-1 rounded-full" style="animation-delay: 4.2s"></span>
  </div>
</template>

<script setup lang="ts">
import type { IAppBackdropProps } from '@/components/app/types';

const { variant = 'device' } = defineProps<IAppBackdropProps>();
</script>

