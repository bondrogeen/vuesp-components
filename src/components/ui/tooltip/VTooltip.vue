<script setup lang="ts">
import type { IVTooltipProps } from './types';
import { nextTick, onBeforeUnmount, ref, useTemplateRef } from 'vue';
import { onClickOutside } from '@vueuse/core';

const { disabled } = defineProps<IVTooltipProps>();

const show = ref(false);
const ready = ref(false);
const position = ref({ top: 0, left: 0 });

const tooltipRef = useTemplateRef('tooltip');
const triggerRef = useTemplateRef('trigger');
const contentRef = useTemplateRef('content');

const VIEWPORT_MARGIN = 12;
const TRIGGER_GAP = 8;

const calculatePosition = () => {
  const rect = triggerRef.value?.getBoundingClientRect();
  if (!rect) return position.value;

  const width = contentRef.value?.offsetWidth ?? 224;
  const height = contentRef.value?.offsetHeight ?? 0;

  let left = rect.left;
  if (left + width > window.innerWidth - VIEWPORT_MARGIN) left = window.innerWidth - width - VIEWPORT_MARGIN;
  if (left < VIEWPORT_MARGIN) left = VIEWPORT_MARGIN;

  let top = rect.bottom + TRIGGER_GAP;
  if (height > 0 && top + height > window.innerHeight - VIEWPORT_MARGIN) {
    const above = rect.top - height - TRIGGER_GAP;
    top = above >= VIEWPORT_MARGIN ? above : Math.max(VIEWPORT_MARGIN, window.innerHeight - height - VIEWPORT_MARGIN);
  }

  return { top, left };
};

const updatePosition = () => {
  position.value = calculatePosition();
};

const onViewportChange = () => {
  if (show.value) updatePosition();
};

const addListeners = () => {
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('scroll', onViewportChange, true);
};

const removeListeners = () => {
  window.removeEventListener('resize', onViewportChange);
  window.removeEventListener('scroll', onViewportChange, true);
};

const onShow = async () => {
  if (disabled) return;
  position.value = calculatePosition();
  ready.value = Boolean(triggerRef.value);
  show.value = true;
  addListeners();
  await nextTick();
  position.value = calculatePosition();
};
const onLeave = () => {
  show.value = false;
  ready.value = false;
  removeListeners();
};

onClickOutside(tooltipRef, () => onLeave());

onBeforeUnmount(() => {
  removeListeners();
});
</script>

<template>
  <div ref="tooltip" class="inline-flex v-tooltip" @mouseenter="onShow" @mouseleave="onLeave">
    <button
      ref="trigger"
      type="button"
      class="inline-flex cursor-pointer items-center justify-center"
      aria-label="Подсказка"
      title="Подсказка"
      :disabled="disabled"
      @click="onShow"
    >
      <slot name="activator" />
    </button>

    <Teleport to="body">
      <transition
        enter-active-class="duration-300 ease-out"
        enter-from-class="transform opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="transform opacity-0 -translate-y-2"
      >
        <div
          v-if="show"
          ref="content"
          class="fixed z-[150]"
          :class="ready ? '' : 'invisible'"
          :style="{
            top: `${position.top}px`,
            left: `${position.left}px`,
          }"
        >
          <slot name="default" :show="show"></slot>
        </div>
      </transition>
    </Teleport>
  </div>
</template>
