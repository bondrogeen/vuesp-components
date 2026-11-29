export interface IVSliderProps {
  modelValue: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  showValue?: boolean;
}

export interface IVSliderEmits {
  (e: 'update:modelValue', value: number): void;
}
