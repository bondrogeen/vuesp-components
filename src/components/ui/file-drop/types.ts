export type TFileDropError = 'size' | 'type';

export interface IVFileDropProps {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  maxSize?: number;
}

export interface IVFileDropEmits {
  (e: 'change', files: FileList): void;
  (e: 'error', message: TFileDropError): void;
}
