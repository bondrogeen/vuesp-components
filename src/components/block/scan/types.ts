import type { TI18nGet } from '@/plugins/i18n/types';

export interface IScanItem {
  id?: number;
  ssid?: string;
  name?: string;
  channel?: number;
  rssi?: number;
  encryptionType?: number;
  isHidden?: number;
}

export interface IBlockScanProps {
  items?: IScanItem[];
  t?: TI18nGet;
}

export interface IBlockScanEmit {
  (e: 'scan', event: Event): void;
  (e: 'select', event: IScanItem): void;
}
