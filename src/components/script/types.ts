import type { TI18nGet } from '@/plugins/i18n/types';

export interface ISuggestion {
  label: string;
  type: 'word' | 'func' | 'var' | 'event';
  description?: string;
  insert?: string;
  detail?: string;
  cursorOffset?: number;
}

export type TTranslator = (key: string) => string;

export type TStatusTone = 'amber' | 'red' | 'green' | 'blue' | 'gray';

export type TLogMode = 'text' | 'hex';

export interface IScriptListItem {
  name: string;
  state: number;
}

export interface IStatusMeta {
  label: string;
  tone: TStatusTone;
}

export interface IRuntimeMetric {
  key: string;
  label: string;
  value: string;
  isError?: boolean;
  title?: string;
}

export interface IScriptLog {
  time: string;
  text: string;
  type?: number;
}

export interface IScriptStudioToolbarProps {
  t?: TI18nGet;
  name: string;
  isBusy: boolean;
  isVmAvailable: boolean;
  isSettingsOpen: boolean;
  isDownloadAvailable: boolean;
  isDirty: boolean;
}

export interface IScriptStudioToolbarEmits {
  save: [];
  rename: [];
  reload: [];
  import: [];
  download: [];
  'stop-all': [];
  'toggle-settings': [];
}

export interface IScriptStudioMetricsProps {
  t?: TI18nGet;
  metrics: IRuntimeMetric[];
}

export interface IScriptStudioActionBarProps {
  t?: TI18nGet;
  logsCount: number;
  lineCount: number;
  byteCount: number;
  stackMax: number | null;
}

export interface IScriptStudioActionBarEmits {
  details: [];
  'show-logs': [];
}

export interface IScriptStudioTabsProps {
  t?: TI18nGet;
  scripts: IScriptListItem[];
  activeName: string;
  draftName: string | null;
  isBusy: boolean;
  isDirty: boolean;
  maxScripts: number;
  ranName: string | null;
}

export interface IScriptStudioTabsEmits {
  select: [script: IScriptListItem];
  'toggle-run': [script: IScriptListItem];
  remove: [name: string];
  create: [];
}

export interface IScriptStudioLogsProps {
  t?: TI18nGet;
  name: string;
  logs: IScriptLog[];
}

export interface IScriptStudioLogsEmits {
  'update:count': [count: number];
  clear: [];
}

export interface IScriptDetailsDialogProps {
  t?: TI18nGet;
  disassembly: string;
  hex: string;
}

export interface IScriptDetailsDialogEmits {
  close: [];
}

export interface IScriptDeleteDialogProps {
  t?: TI18nGet;
  name: string;
  isBusy: boolean;
}

export interface IScriptDeleteDialogEmits {
  confirm: [];
  close: [];
}

export interface IScriptRenameDialogProps {
  t?: TI18nGet;
  name: string;
  isBusy: boolean;
}

export interface IScriptRenameDialogEmits {
  save: [name: string];
  close: [];
}

export interface IScriptDiscardDialogEmits {
  save: [];
  discard: [];
  cancel: [];
}

export interface IScriptDiscardDialogProps {
  t?: TI18nGet;
}
