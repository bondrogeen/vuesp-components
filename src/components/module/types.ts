import type { TBadgeColor, TBadgeVariant } from '@/components/ui/badge/types';

export interface IModuleHeaderProps {
  statusDotClass: string;
  statusText: string;
  summary?: string;
  isSettingsOpen?: boolean;
  settingsLabel: string;
}

export interface IModuleHeaderEmits {
  'toggle-settings': [];
}

export interface IModulePinBadge {
  key: string;
  label: string;
  color?: TBadgeColor;
  variant?: TBadgeVariant;
}

export interface IModulePinBadgesProps {
  items: readonly IModulePinBadge[];
  emptyText?: string;
}
