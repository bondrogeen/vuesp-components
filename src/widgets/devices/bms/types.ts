import type { TI18nGet } from '@/plugins/i18n/types';

import type { IWidgetBaseConfig } from '../../types';

export type TBmsPage = 'summary' | 'cells' | 'info';

export interface IBmsProtectionFlag {
  mask: number;
  label?: string;
  labelKey?: string;
}

export interface IBmsView {
  online?: boolean;
  updatedAt?: number;
  voltage: number;
  current: number;
  soc: number;
  capacity: number;
  fullCapacity: number;
  cycles?: number;
  cells?: number[];
  cellsText?: string[];
  temperatures?: number[];
  temperaturesText?: string[];
  chargeMosfet?: boolean;
  dischargeMosfet?: boolean;
  protections?: string[];
  protectionStatus?: number;
  version?: string;
  serial?: string;
}

export interface IBmsWidgetConfig extends IWidgetBaseConfig {
  pages?: TBmsPage[];
  cellRange?: [number, number];
  protectionFlags?: IBmsProtectionFlag[];
  showCells?: boolean;
  showTemperatures?: boolean;
  showProtections?: boolean;
  showMosfets?: boolean;
  labels?: Record<string, string>;
  locale?: string;
}

export interface IBmsWidgetProps {
  title?: string;
  subtitle?: string;
  online?: boolean;
  voltage?: number;
  voltageText?: string;
  current?: number;
  currentText?: string;
  soc?: number;
  socText?: string;
  capacity?: number;
  capacityText?: string;
  fullCapacity?: number;
  fullCapacityText?: string;
  power?: number;
  powerText?: string;
  cycles?: number;
  cells?: number[];
  cellsText?: string[];
  temperatures?: number[];
  temperaturesText?: string[];
  chargeMosfet?: boolean;
  dischargeMosfet?: boolean;
  protections?: string[];
  protectionStatus?: number;
  version?: string;
  serial?: string;
  updatedAt?: number;
  cellRangeMin?: number;
  cellRangeMax?: number;
  showTemperatures?: boolean;
  showProtections?: boolean;
  showMosfets?: boolean;
  showCells?: boolean;
  config?: IBmsWidgetConfig;
  t?: TI18nGet;
  editable?: boolean;
}

export interface IBmsSource {
  voltage?: number;
  voltageText?: string;
  current?: number;
  currentText?: string;
  SOC?: number;
  capacity?: number;
  fccRaw?: number;
  cycle?: number;
  cell1?: number;
  cell2?: number;
  cell3?: number;
  cell4?: number;
  temp1?: number;
  temp2?: number;
  temp3?: number;
  temp4?: number;
  cellCount?: number;
  tempCount?: number;
  status3?: number;
  protectionStatus?: number;
  version?: string;
}
