import type { IMenuItem } from '@/types';
import { localSet, localGet } from '@/helpers/web-api';

export const isNewVersion = (name = 'isShow') => {
  const isShow = localGet(name);
  if (!isShow) localSet(name, 'true');
  return !isShow;
};

export const changeTheme = (value: string) => {
  localSet('theme', value);
  if (typeof document === 'undefined') return;

  document.documentElement.classList.remove('dark');
  document.documentElement.classList.remove('light');
  document.documentElement.classList.add(value);
};

export const normalizeMenuPath = (path: string): string => {
  const clean = (path || '/').split(/[?#]/)[0].trim();
  if (!clean) return '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  return withLeading.length > 1 ? withLeading.replace(/\/+$/, '') || '/' : '/';
};

export const isMenuPathActive = (itemPath: string | undefined, activePath: string): boolean => {
  if (!itemPath) return false;
  const item = normalizeMenuPath(itemPath);
  const active = normalizeMenuPath(activePath);
  if (item === '/') return active === '/';
  return active === item || active.startsWith(`${item}/`);
};

export const isMenuItemActive = (item: IMenuItem, activePath: string): boolean => {
  if (isMenuPathActive(item.path, activePath)) return true;
  return Boolean(item.children?.some(child => isMenuItemActive(child, activePath)));
};

export const findMenuItem = (items: IMenuItem[] | null, path: string): IMenuItem | null => {
  if (!items) return null;
  for (const item of items) {
    if (path === '/' || item.path === '/') continue;
    if (isMenuPathActive(item.path, path)) return item;
    const child = findMenuItem(item.children ?? null, path);
    if (child) return child;
  }
  return null;
};

export const getPageTitle = (menu: IMenuItem[], path: string): IMenuItem | null => findMenuItem(menu, path);
