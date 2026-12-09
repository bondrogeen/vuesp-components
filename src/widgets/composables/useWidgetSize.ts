import { useElementSize } from '@vueuse/core';
import { computed, type Ref } from 'vue';

import type { TWidgetSizeClass } from '../types';

const WIDTH_STEPS = { sm: 200, md: 320, lg: 480 } as const;
const HEIGHT_STEPS = { sm: 160, md: 260, lg: 400 } as const;

const RANK: Record<TWidgetSizeClass, number> = { xs: 0, sm: 1, md: 2, lg: 3 };

const stepToClass = (value: number, steps: { sm: number; md: number; lg: number }): TWidgetSizeClass => {
  if (value >= steps.lg) return 'lg';
  if (value >= steps.md) return 'md';
  if (value >= steps.sm) return 'sm';
  return 'xs';
};

/**
 * Widget layout depends on the size of its own container, not on the viewport.
 * The overall class is the most constrained axis, so a short wide tile still
 * uses a compact layout.
 */
export const useWidgetSize = (target: Ref<HTMLElement | null>) => {
  const { width, height } = useElementSize(target);

  const widthClass = computed<TWidgetSizeClass>(() => stepToClass(width.value, WIDTH_STEPS));
  const heightClass = computed<TWidgetSizeClass>(() => stepToClass(height.value, HEIGHT_STEPS));

  const size = computed<TWidgetSizeClass>(() =>
    RANK[widthClass.value] <= RANK[heightClass.value] ? widthClass.value : heightClass.value,
  );

  const isWide = computed(() => RANK[widthClass.value] >= RANK.md);
  const isTall = computed(() => RANK[heightClass.value] >= RANK.md);

  return { width, height, widthClass, heightClass, size, isWide, isTall };
};
