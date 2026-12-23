import type { IStorageCardLabels, TStorageCardLocale } from './types';

const ru: IStorageCardLabels = {
  createFolder: 'Добавить каталог',
  folderName: 'Имя каталога',
  root: 'Корень',
  add: 'Добавить',
  cancel: 'Нет',
  cancelMove: 'Отмена',
  more: 'Действия',
  select: 'Выбрать',
  selectAll: 'Выбрать все',
  clearSelection: 'Снять выбор',
  selected: 'Выбрано {count}',
  download: 'Скачать',
  move: 'Переместить',
  remove: 'Удалить',
  moveTitle: 'Переместить в каталог',
  moveConfirm: 'Переместить сюда',
  moveEmpty: 'Нет подкаталогов',
};

const en: IStorageCardLabels = {
  createFolder: 'Create folder',
  folderName: 'Folder name',
  root: 'Root',
  add: 'Add',
  cancel: 'No',
  cancelMove: 'Cancel',
  more: 'Actions',
  select: 'Select',
  selectAll: 'Select all',
  clearSelection: 'Clear selection',
  selected: 'Selected {count}',
  download: 'Download',
  move: 'Move',
  remove: 'Delete',
  moveTitle: 'Move to folder',
  moveConfirm: 'Move here',
  moveEmpty: 'No subfolders',
};

const dictionaries: Record<TStorageCardLocale, IStorageCardLabels> = { ru, en };

export const storageCardLabels = (locale: TStorageCardLocale): IStorageCardLabels =>
  dictionaries[locale] ?? ru;
