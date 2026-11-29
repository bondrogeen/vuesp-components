export type TRadioGroupDirection = 'vertical' | 'horizontal';
export type TRadioGroupSize = 'sm' | 'md';

export interface IVRadioGroupItem {
  label: string;
  value: string | number;
  description?: string;
  disabled?: boolean;
}

export interface IVRadioGroupProps {
  modelValue: string | number;
  items: IVRadioGroupItem[];
  name?: string;
  direction?: TRadioGroupDirection;
  size?: TRadioGroupSize;
  disabled?: boolean;
  label?: string;
}

export interface IVRadioGroupEmits {
  (e: 'update:modelValue', value: string | number): void;
}
