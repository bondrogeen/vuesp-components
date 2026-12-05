import type { IListItem } from '@/types';
import type { TI18nGet } from '@/plugins/i18n/types';

export interface IBlockServiceProps {
  t?: TI18nGet;
  locale: string;
  locales: IListItem<string>[];
}

export interface IBlockServiceEmit {
  (e: 'reboot' | 'reset', event: Event): void;
  (e: 'locale', item: IListItem<string>): void;
}
