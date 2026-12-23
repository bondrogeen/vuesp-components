import type { ComputedRef, Ref } from 'vue';
import type { IListItem } from '@/types/components';

export interface IStorageFile {
  name: string;
  size: number;
  isDir: boolean;
  isFile: boolean;
}

export interface IStorageFolder {
  name: string;
  // Full browser path including the adapter root segment, for example [root, 'docs'].
  path: string[];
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

export type TStorageCardAction = TStorageAction | 'select';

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

  // Selection is scoped to the current directory and holds selected names.
  selection: Ref<string[]>;
  selectedFiles: ComputedRef<IStorageFile[]>;
  toggleSelect: (file: IStorageFile, selected?: boolean) => void;
  selectAll: () => void;
  clearSelection: () => void;

  // The host runs bulk operations and confirmation dialogs through its own
  // adapter/browser layer. downloadSelected ignores folders; removeSelected
  // and moveSelected confirm before changing files and clear selection on
  // success. listFolders returns child folders of the given browser path.
  downloadSelected: () => void | Promise<void>;
  removeSelected: () => void | Promise<void>;
  moveSelected: (targetPath: string[]) => void | Promise<void>;
  listFolders: (path: string[]) => Promise<IStorageFolder[]>;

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
  cancelMove: string;
  more: string;
  select: string;
  selectAll: string;
  clearSelection: string;
  selected: string;
  download: string;
  move: string;
  remove: string;
  moveTitle: string;
  moveConfirm: string;
  moveEmpty: string;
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

export interface IStorageMoveDialogProps {
  open: boolean;
  title: string;
  confirmText: string;
  cancelText: string;
  emptyText: string;
  rootLabel: string;
  rootPath: string[];
  initialPath: string[];
  excludedPaths: readonly string[][];
  listFolders: (path: string[]) => Promise<IStorageFolder[]>;
}

export interface IStorageMoveDialogEmits {
  close: [];
  submit: [targetPath: string[]];
}
