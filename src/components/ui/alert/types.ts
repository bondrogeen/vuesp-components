export type TAlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface IVAlertProps {
  variant?: TAlertVariant;
  title?: string;
  dismissible?: boolean;
  icon?: string;
}

export interface IVAlertEmits {
  (e: 'dismiss'): void;
}
