import type { TI18nGet } from '@/plugins/i18n/types';

export interface IBlockUpdateProps {
  t?: TI18nGet;
}

export interface IBlockUpdateEmits {
  (e: 'update', value: string, formData: FormData): void;
}
