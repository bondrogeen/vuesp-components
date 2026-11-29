export interface IFieldTypeOption {
  name: string;
  value: string | number;
}

export interface IFieldListItem {
  id: string | number;
  key: string;
  type: string | number;
  enabled: boolean;
}

export interface IVFieldRowProps {
  id: string | number;
  fieldKey: string;
  type: string | number;
  types: IFieldTypeOption[];
  enabled?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export interface IVFieldRowEmits {
  (e: 'toggle', value: boolean): void;
  (e: 'remove'): void;
  (e: 'update:type', value: string | number): void;
}

export interface IVFieldListProps {
  items: IFieldListItem[];
  types: IFieldTypeOption[];
  draggable?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export interface IVFieldListEmits {
  (e: 'toggle', id: string | number, enabled: boolean): void;
  (e: 'remove', id: string | number): void;
  (e: 'update:type', id: string | number, value: string | number): void;
  (e: 'reorder', items: IFieldListItem[]): void;
}
