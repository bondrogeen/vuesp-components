export type TCopyButtonSize = 'sm' | 'md';
export type TCopyButtonVariant = 'soft' | 'ghost' | 'outline';

export interface IVCopyButtonProps {
  value: string;
  label?: string;
  size?: TCopyButtonSize;
  variant?: TCopyButtonVariant;
  disabled?: boolean;
}

export interface IVCopyButtonEmits {
  (e: 'copied'): void;
}
