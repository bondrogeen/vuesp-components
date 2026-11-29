export interface IVInlineEditProps {
  modelValue?: string;
  placeholder?: string;
  disabled?: boolean;
}

export interface IVInlineEditEmits {
  (e: 'update:modelValue', value: string): void;
  (e: 'cancel'): void;
}
