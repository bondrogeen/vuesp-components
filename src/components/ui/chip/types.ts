export interface IVChipProps {
  selected?: boolean;
  disabled?: boolean;
  removable?: boolean;
  variant?: 'soft' | 'outline';
  size?: 'sm' | 'md';
}

export interface IVChipEmits {
  (e: 'click', value: Event): void;
  (e: 'remove', value: Event): void;
}
