import type { TI18nGet } from '@/plugins/i18n/types';

import { en } from '../locales/en';
import { ru } from '../locales/ru';

const dictionaries: Record<string, unknown> = { en, ru };

const getByPath = (source: unknown, key: string): string | undefined => {
  let current: unknown = source;

  for (const part of key.split('.')) {
    if (typeof current !== 'object' || current === null) return undefined;
    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === 'string' ? current : undefined;
};

const interpolate = (value: string, params?: Record<string, string | number>): string => {
  if (!params) return value;

  return Object.entries(params).reduce((result, [key, param]) => result.split(`{${key}}`).join(String(param)), value);
};

/**
 * Widgets accept the host translator. When a key is missing, the package
 * dictionary is used so standalone widgets still render readable labels.
 */
export const useWidgetI18n = (t?: TI18nGet, locale = 'en'): TI18nGet => {
  const dictionary = dictionaries[locale] ?? dictionaries.en;

  return (key: string, params?: Record<string, string | number>): string => {
    const translated = t?.(key, params);
    if (translated && translated !== key) return translated;

    const fallback = getByPath(dictionary, key) ?? getByPath(dictionaries.en, key);
    return interpolate(fallback ?? key, params);
  };
};
