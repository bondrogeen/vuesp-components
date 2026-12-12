import type { IStorageCardLabels, TStorageCardLocale } from './types';

const ru: IStorageCardLabels = {
  createFolder: 'Добавить каталог',
  folderName: 'Имя каталога',
  root: 'Корень',
  add: 'Добавить',
  cancel: 'Нет',
};

const en: IStorageCardLabels = {
  createFolder: 'Create folder',
  folderName: 'Folder name',
  root: 'Root',
  add: 'Add',
  cancel: 'No',
};

const dictionaries: Record<TStorageCardLocale, IStorageCardLabels> = { ru, en };

export const storageCardLabels = (locale: TStorageCardLocale): IStorageCardLabels =>
  dictionaries[locale] ?? ru;
