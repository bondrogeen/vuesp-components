export interface IVNumberStepperProps {
  modelValue: number;
  min?: number;
  max?: number;
  step?: number;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export interface IVNumberStepperEmits {
  (e: 'update:modelValue', value: number): void;
}
