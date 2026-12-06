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

export interface ISettings {
  wifiDhcp: number;
  wifiMode: number;
  authMode: number;
  version: number;
  device: number;
  discovery: number;
  discoveryInterval: number;
  discoveryPort: number;
  wifiIp: number[];
  wifiSubnet: number[];
  wifiGateway: number[];
  wifiDns: number[];
  wifiSsid: string;
  wifiPass: string;
  authLogin: string;
  authPass: string;
  ethEnabled: number;
  ethDhcp: number;
  ethIp: number[];
  ethSubnet: number[];
  ethGateway: number[];
  ethDns: number[];
}

export interface IDeviceServiceFeatures {
  ethernet?: boolean;
  discovery?: boolean;
}

export interface IDeviceInfo {
  firmware?: number[];
  freeHeap?: number;
  minFreeHeap?: number;
  maxBlock?: number;
  stackFree?: number;
  loopLastUs?: number;
  loopP95Us?: number;
  loopMaxUs?: number;
  loopCount?: number;
  fragmentation?: number;
  clients?: number;
  scripts?: number;
  peers?: number;
  wifi?: number;
  ethernet?: number;
  ethSpeed?: number;
  ethIp?: number[];
  totalBytes?: number;
  usedBytes?: number;
  name?: string;
  uptime?: number;
}

export interface IDeviceServiceState {
  ports: Record<string, IPort>;
  serialport?: ISerialPort;
  info?: IDeviceInfo;
  settings?: ISettings;
  [key: string]: unknown;
}

export interface IDeviceDialogRequest {
  value: boolean;
  title?: string;
  message?: string;
  callback?: () => void;
}

export interface IFileEntry {
  name: string;
  size: number;
  isDir?: number;
  isFile?: number;
}

export interface IScanResult {
  ssid?: string;
  [key: string]: unknown;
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
  locales?: string[];
  setLocale?: (locale: string) => void;
  storageKey?: string;
  inlineMenu?: boolean;
  files?: IDeviceFilesApi;
  settings?: ISettings;
  features?: IDeviceServiceFeatures;
  onFlash?: (body: FormData) => Promise<unknown>;
  onShowInfo?: () => void;
  onMessages?: (listener: (key: string, data?: unknown) => void) => () => void;
  onDialog?: (request: IDeviceDialogRequest) => void;
  onRestore?: (path: string) => Promise<unknown>;
}

export interface IGpioInput {
  index: number;
  value: number;
  isButton: number;
}

export interface IServiceGPIOProps {
  context: IDeviceServiceContext;
  inputs?: IGpioInput[];
  onInputMode?: (input: IGpioInput, isButton: boolean) => void;
}

export interface IServiceSerialProps {
  context: IDeviceServiceContext & { storageKey?: string };
}

export interface IServiceStorageProps {
  context: IDeviceServiceContext & {
    onFiles: (listener: (file: IFileEntry) => void) => () => void;
  };
}

export interface IServiceSettingsProps {
  context: IDeviceServiceContext & {
    settings: ISettings;
    main: IDeviceServiceState;
    features: IDeviceServiceFeatures;
    locales: string[];
    setLocale: (locale: string) => void;
  };
}
