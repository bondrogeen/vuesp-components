export interface IVTextareaProps {
  modelValue?: string;
  label?: string;
  placeholder?: string;
  rows?: number;
  mono?: boolean;
  readonly?: boolean;
  disabled?: boolean;
  error?: string;
  hideMessage?: boolean;
  maxlength?: number;
}

export interface IVTextareaEmits {
  (e: 'update:modelValue', value: string): void;
  (e: 'enter' | 'blur' | 'focus', event: Event): void;
}
