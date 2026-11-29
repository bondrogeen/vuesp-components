export interface IVSwitchProps {
  modelValue?: boolean;
  disabled?: boolean;
  loading?: boolean;
  size?: 'sm' | 'md';
  label?: string;
  description?: string;
}

export interface IVSwitchEmits {
  (e: 'update:modelValue', value: boolean): void;
}
