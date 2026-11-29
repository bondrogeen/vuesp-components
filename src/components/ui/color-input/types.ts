export interface IVColorInputProps {
  modelValue: string;
  label?: string;
  disabled?: boolean;
  showHex?: boolean;
}

export interface IVColorInputEmits {
  (e: 'update:modelValue', value: string): void;
}
