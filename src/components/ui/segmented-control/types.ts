export interface ISegmentedControlItem {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface IVSegmentedControlProps {
  modelValue: string | number;
  items: ISegmentedControlItem[];
  size?: 'sm' | 'md';
}

export interface IVSegmentedControlEmits {
  (e: 'update:modelValue', value: string | number): void;
}
