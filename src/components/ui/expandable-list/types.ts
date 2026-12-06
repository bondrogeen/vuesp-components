export type TExpandableKey = string | number;

export interface IExpandableListProps<T> {
  items: T[];
  itemKey: (item: T) => TExpandableKey;
  expandable?: (item: T) => boolean;
  modelValue?: TExpandableKey | TExpandableKey[] | null;
  multiple?: boolean;
  listClass?: string;
  itemClass?: string;
  detailsClass?: string;
}

export interface IExpandableListEmits {
  'update:modelValue': [value: TExpandableKey | TExpandableKey[] | null];
}
