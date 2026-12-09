import type { IBmsSource, IBmsView } from './types';

const stripNulls = (value?: string): string | undefined => {
  if (!value) return undefined;
  const clean = value.replace(/\0.*$/, '').trim();
  return clean || undefined;
};

const toCount = (value: number | undefined, fallback: number): number =>
  value && value > 0 ? value : fallback;

/**
 * Converts the device `Device` structure shared by BMS projects into the
 * widget view. It only needs a structural subset, so projects that extend
 * the firmware structure keep working without generated protocol types.
 */
export const toBmsView = (source?: IBmsSource | null): IBmsView => {
  const cellCount = toCount(source?.cellCount, 4);
  const tempCount = toCount(source?.tempCount, 4);
  const status3 = source?.status3 ?? 0;

  const cells = [source?.cell1 ?? 0, source?.cell2 ?? 0, source?.cell3 ?? 0, source?.cell4 ?? 0].slice(0, cellCount);
  const temperatures = [source?.temp1 ?? 0, source?.temp2 ?? 0, source?.temp3 ?? 0, source?.temp4 ?? 0].slice(
    0,
    tempCount,
  );

  return {
    voltage: source?.voltage ?? 0,
    current: source?.current ?? 0,
    soc: source?.SOC ?? 0,
    capacity: source?.capacity ?? 0,
    fullCapacity: source?.fccRaw ?? 0,
    cycles: source?.cycle ?? 0,
    cells,
    temperatures,
    chargeMosfet: Boolean(status3 & 2),
    dischargeMosfet: Boolean(status3 & 4),
    protectionStatus: source?.protectionStatus ?? 0,
    version: stripNulls(source?.version),
  };
};

export const emptyBmsView = (): IBmsView => toBmsView(null);
