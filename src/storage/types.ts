import type { ComputedRef, Ref } from 'vue';
import type { IListItem } from '@/types/components';

export interface IStorageFile {
  name: string;
  size: number;
  isDir: boolean;
  isFile: boolean;
}

export type TStorageSource = 'fs' | 'sd';

export type TStorageAction =
  | 'reload'
  | 'upload'
  | 'mkdir'
  | 'format'
  | 'format16'
  | 'format32'
  | 'download'
  | 'remove';

export interface IStorageFormatOption {
  fat: 16 | 32;
  label: string;
  available: boolean;
  reason?: string;
}

// The card renders this contract; adapters, HTTP and device state stay in the
// host application and are not part of the package.
export interface IStorageBrowser {
  source: TStorageSource;
  title: ComputedRef<string>;
  path: Ref<string[]>;
  files: Ref<IStorageFile[]>;
  loading: Ref<boolean>;
  emptyText: ComputedRef<string>;
  used: ComputedRef<number>;
  total: ComputedRef<number>;
  mainMenu: ComputedRef<IListItem<TStorageAction>[]>;
  fileMenu: (file: IStorageFile) => IListItem<TStorageAction>[];

  refresh: () => Promise<void>;
  navigate: (index: number) => void;
  open: (file: IStorageFile) => void;
  action: (value: TStorageAction) => void | Promise<void>;
  fileAction: (file: IStorageFile, value: TStorageAction) => void | Promise<void>;
  upload: (files: FileList) => void | Promise<void>;
  createFolder: (name: string) => Promise<boolean>;
  dragStart: (event: DragEvent, file: IStorageFile) => void;
  drop: (event: DragEvent, target?: IStorageFile) => void | Promise<void>;
}

export interface IStorageCardLabels {
  createFolder: string;
  folderName: string;
  root: string;
  add: string;
  cancel: string;
}

export type TStorageCardLocale = 'ru' | 'en';

export interface IStorageCardProps {
  browser: IStorageBrowser;
  minHeight?: string;
  locale?: TStorageCardLocale;
  labels?: Partial<IStorageCardLabels>;
}

export interface IStorageFolderDialogProps {
  open: boolean;
  title: string;
  label: string;
  cancelText: string;
  submitText: string;
  submit: (name: string) => Promise<boolean>;
}

export interface IStorageFolderDialogEmits {
  close: [];
}
