export type TBadgeColor = 'gray' | 'cyan' | 'green' | 'amber' | 'red';

export type TBadgeVariant = 'soft' | 'outline';

export interface IVBadgeProps {
  color?: TBadgeColor;
  size?: 'sm' | 'md';
  variant?: TBadgeVariant;
}
