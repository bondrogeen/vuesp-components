export interface IListItem<T> {
  id?: number;
  name: string;
  value: T;
}

export interface IMenuItem {
  name: string;
  icon?: string;
  path?: string;
  children?: IMenuItem[];
}

export interface IDialog {
  message?: string;
  title?: string;
  value?: boolean;
  callback?: () => void;
}

export interface IVListObjectReturnData {
  key: string;
  path: string;
  isObject: boolean;
  pathParts?: string[];
}

export interface INotification {
  key?: number;
  isNew: number;
  color: number;
  timeout: number;
  date: number;
  text: string;
}

export * from '@/components/types';
