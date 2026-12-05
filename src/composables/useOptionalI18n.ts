import { inject } from 'vue';

import type { II18nInstance, TI18nGet } from '@/plugins/i18n/types';

/**
 * Uses an explicitly passed translator when the host already has its own i18n
 * (for example vue-i18n in the hub), otherwise falls back to the package's
 * optional i18n plugin.
 */
export const useOptionalI18n = (translate?: TI18nGet): TI18nGet => {
  const i18n = inject<II18nInstance | null>('i18n', null);
  return translate ?? i18n?.$t ?? ((key: string) => key);
};
