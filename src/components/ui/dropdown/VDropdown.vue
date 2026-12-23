<script setup lang="ts">
import type { IVDropdownProps, IVDropdownEmits, IVDropdownOn } from './types';
import type { CSSProperties } from 'vue';
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue';
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core';

import VPopup from '@/components/ui/dialog/VPopup.vue';

const { top = 'calc(100% + 8px)', left = '', right = '0', bottom = '', height = '200px', hideOnClick = true, disabled = false, title = '' } = defineProps<IVDropdownProps>();

const emit = defineEmits<IVDropdownEmits>();

const breakpoints = useBreakpoints(breakpointsTailwind);
const isLgOrLarger = breakpoints.greaterOrEqual('lg');

const root = ref<HTMLElement | null>(null);
const panel = ref<HTMLElement | null>(null);

const isShow = ref(false);
const positioned = ref(false);
const getStyle = computed(() => ({ top, left, right, bottom, 'max-height': height }));

const anchorRect = ref({ top: 0, left: 0, width: 0, height: 0 });
const anchorStyle = computed<CSSProperties>(() => ({
  position: 'fixed',
  top: `${anchorRect.value.top}px`,
  left: `${anchorRect.value.left}px`,
  width: `${anchorRect.value.width}px`,
  height: `${anchorRect.value.height}px`,
}));

const updatePosition = () => {
  if (!root.value) return;
  const rect = root.value.getBoundingClientRect();
  anchorRect.value = { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
  positioned.value = true;
};

const onDocumentClick = (e: Event) => {
  if (!isLgOrLarger.value || !isShow.value) return;
  const target = e.target as Node | null;
  if (!target) return;
  if (root.value?.contains(target) || panel.value?.contains(target)) return;
  onHide(e);
};

const addListeners = () => {
  document.addEventListener('click', onDocumentClick);
  window.addEventListener('resize', updatePosition);
  window.addEventListener('scroll', updatePosition, true);
};
const removeListeners = () => {
  document.removeEventListener('click', onDocumentClick);
  window.removeEventListener('resize', updatePosition);
  window.removeEventListener('scroll', updatePosition, true);
};

watch(
  [isShow, isLgOrLarger],
  async ([show, showDesktop]) => {
    if (!show || !showDesktop) {
      removeListeners();
      return;
    }
    addListeners();
    await nextTick();
    if (isShow.value && isLgOrLarger.value) updatePosition();
  },
  { flush: 'post' },
);

onBeforeUnmount(removeListeners);

const onClick = (e: Event) => {
  emit('click', isShow.value);
  if (disabled) return;
  if (!isShow.value) onShow(e);
  else if (hideOnClick) onHide(e);
};
const onShow = (e: Event) => {
  updatePosition();
  isShow.value = true;
  emit('show', e);
};
const onHide = (e: Event) => {
  isShow.value = false;
  emit('close', e);
};
const onSet = (value: boolean) => {
  if (value) {
    onShow(new Event('show'));
  } else {
    onHide(new Event('hide'));
  }
};

const onClose = () => {
  onHide(new Event('hide'));
};

const on: IVDropdownOn = { click: onClick, open: onShow, set: onSet };
</script>

<template>
  <div ref="root" class="relative">
    <div class="flex items-center cursor-pointer">
      <slot name="activator" :on="on" :is-show="isShow" />
    </div>

    <Teleport to="body">
      <transition
        v-if="isLgOrLarger"
        enter-active-class="duration-300 ease-out"
        enter-from-class="transform opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="transform opacity-0 -translate-y-2"
      >
        <div v-if="isShow" class="fixed pointer-events-none z-[100]" :style="{ ...anchorStyle, visibility: positioned ? 'visible' : 'hidden' }">
          <div ref="panel" class="absolute min-w-full pointer-events-auto z-30" :style="getStyle">
            <slot :on="on" :show="onShow" :hide="onHide" :is-show="isShow" :is-lg-or-larger="isLgOrLarger" />
          </div>
        </div>
      </transition>
    </Teleport>

    <VPopup v-if="!isLgOrLarger && isShow" :title="title" @close="onClose">
      <template #default="{ on }">
        <slot :on="on" :show="onShow" :hide="onHide" :is-show="isShow" :is-lg-or-larger="isLgOrLarger" />
      </template>
    </VPopup>
  </div>
</template>
