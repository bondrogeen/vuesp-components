import { reactive } from 'vue';

import type { IToastItem, IToastOptions, TToastVariant } from '@/components/ui/toast/types';

const DEFAULT_DURATION = 0;
const MAX_TOASTS = 4;

const timers = new Map<number, ReturnType<typeof setTimeout>>();

let seed = 0;

export const toasts = reactive<IToastItem[]>([]);

const clearTimer = (id: number) => {
  const timer = timers.get(id);

  if (!timer) return;

  clearTimeout(timer);
  timers.delete(id);
};

export const remove = (id: number) => {
  clearTimer(id);

  const index = toasts.findIndex((toast) => toast.id === id);

  if (index === -1) return;

  toasts.splice(index, 1);
};

export const clear = () => {
  timers.forEach((timer) => clearTimeout(timer));
  timers.clear();
  toasts.splice(0, toasts.length);
};

export const push = (options: IToastOptions = {}): number => {
  const id = ++seed;

  const toast: IToastItem = {
    id,
    variant: options.variant ?? 'info',
    title: options.title ?? '',
    description: options.description ?? '',
    closable: options.closable ?? true,
    duration: options.duration ?? DEFAULT_DURATION,
  };

  toasts.push(toast);

  while (toasts.length > MAX_TOASTS) {
    const oldest = toasts[0];

    if (!oldest) break;

    remove(oldest.id);
  }

  if (toast.duration > 0) {
    timers.set(
      id,
      setTimeout(() => remove(id), toast.duration)
    );
  }

  return id;
};

type TToastShortcutOptions = Omit<IToastOptions, 'variant'>;

const withVariant = (variant: TToastVariant) => (input: string | TToastShortcutOptions, options: TToastShortcutOptions = {}) => {
  if (typeof input === 'string') return push({ ...options, title: input, variant });

  return push({ ...input, variant });
};

const success = withVariant('success');
const error = withVariant('error');
const info = withVariant('info');
const warning = withVariant('warning');

export const useToast = () => ({
  toasts,
  push,
  remove,
  clear,
  success,
  error,
  info,
  warning,
});
