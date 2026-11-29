export type TToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface IToastOptions {
  title?: string;
  description?: string;
  variant?: TToastVariant;
  closable?: boolean;
  duration?: number;
}

export interface IToastItem {
  id: number;
  variant: TToastVariant;
  title: string;
  description: string;
  closable: boolean;
  duration: number;
}

export interface IVToastProps {
  variant?: TToastVariant;
  title?: string;
  description?: string;
  closable?: boolean;
}

export interface IVToastEmits {
  (e: 'close'): void;
}
