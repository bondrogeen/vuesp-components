import type { IBmsProtectionFlag } from './types';

export const BMS_PROTECTION_FLAGS: IBmsProtectionFlag[] = [
  { mask: 1 << 0, labelKey: 'widgets.bms.protection.cellOvervoltage' },
  { mask: 1 << 1, labelKey: 'widgets.bms.protection.cellUndervoltage' },
  { mask: 1 << 2, labelKey: 'widgets.bms.protection.packOvervoltage' },
  { mask: 1 << 3, labelKey: 'widgets.bms.protection.packUndervoltage' },
  { mask: 1 << 4, labelKey: 'widgets.bms.protection.chargeOvertemp' },
  { mask: 1 << 5, labelKey: 'widgets.bms.protection.chargeLowTemp' },
  { mask: 1 << 6, labelKey: 'widgets.bms.protection.dischargeOvertemp' },
  { mask: 1 << 7, labelKey: 'widgets.bms.protection.dischargeLowTemp' },
  { mask: 1 << 8, labelKey: 'widgets.bms.protection.chargeOvercurrent' },
  { mask: 1 << 9, labelKey: 'widgets.bms.protection.dischargeOvercurrent' },
  { mask: 1 << 10, labelKey: 'widgets.bms.protection.frontendError' },
  { mask: 1 << 11, labelKey: 'widgets.bms.protection.softwareLock' },
];
