export interface IPort {
  key?: number;
  gpio: number;
  value: number;
  mode: number;
  interrupt: number;
  list: number;
  disabled: number;
  isButton: number;
  command: number;
  isPressed: number;
  count: number;
  empty: number;
  valueOld: number;
  pressStart: number;
}

export interface IDeviceEnums {
  KEY: Record<string, number>;
  CMD: Record<string, number>;
  PORT: Record<string, number>;
  [group: string]: Record<string, number>;
}

export interface ISerialPort {
  key?: number;
  command: number;
  status: number;
  enabled: number;
  baud: number;
  dataBits: number;
  parity: number;
  stopBits: number;
  flags: number;
  rxCount: number;
  txCount: number;
  rxLen: number;
  txLen: number;
  rx: number[];
  tx: number[];
}

export interface IDeviceServiceState {
  ports: Record<string, IPort>;
  serialport?: ISerialPort;
  info?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface IDeviceDialogRequest {
  value: boolean;
  message?: string;
  callback?: () => void;
}

export interface IFileEntry {
  name: string;
  size: number;
  isDir?: number;
  isFile?: number;
}

export interface IDeviceFilesApi {
  upload(files: FileList | null, path: string): Promise<boolean>;
  remove(path: string): Promise<boolean>;
  format(): Promise<boolean>;
  download(path: string, name: string): void;
}

/**
 * Everything a device service page needs from its host. The host owns the
 * transport (device WebSocket in vuesp, Socket.IO in the hub), i18n and
 * dialogs; the shared page stays framework-agnostic.
 */
export interface IDeviceServiceContext {
  main: IDeviceServiceState;
  enums: IDeviceEnums;
  send: (key: string, data?: Record<string, unknown>) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  locale?: 'ru' | 'en';
  storageKey?: string;
  files?: IDeviceFilesApi;
  onDialog?: (request: IDeviceDialogRequest) => void;
  onRestore?: (path: string) => Promise<unknown>;
}

export interface IServiceGPIOProps {
  context: IDeviceServiceContext;
}

export interface IServiceSerialProps {
  context: IDeviceServiceContext & { storageKey?: string };
}

export interface IServiceStorageProps {
  context: IDeviceServiceContext & {
    onFiles: (listener: (file: IFileEntry) => void) => () => void;
  };
}
