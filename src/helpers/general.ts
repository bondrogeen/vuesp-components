export const jsonParse = (data: string | null) => {
  try {
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.warn(error);
    return data;
  }
};

export const jsonString = (data: unknown): string => (typeof data === 'object' ? JSON.stringify(data) : (data as string));

export const clone = (obj: object) => jsonParse(jsonString(obj));

export const toByte = (value: number) => {
  const sizes = ['B', 'KB', 'MB'];
  if (value == 0) return '0 B';
  let i = Math.floor(Math.log(value) / Math.log(1024));
  if (i > 1) i = 1;
  return Math.round(value / Math.pow(1024, i)) + ' ' + sizes[i];
};

// Byte counter for volumes and files that can exceed a megabyte. Unlike
// toByte this keeps going up to GB, which a storage card or a flash image
// needs.
export const formatSize = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) return '0 B';
  if (value >= 1024 ** 3) return `${(value / 1024 ** 3).toFixed(2)} GB`;
  if (value >= 1024 ** 2) return `${(value / 1024 ** 2).toFixed(1)} MB`;
  return toByte(value);
};

// Adaptive memory units for the status block: switches KB → MB → GB
// once the value in the current unit exceeds 10000.
export const formatMemory = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) return '0 KB';
  let size = value / 1024;
  const units = ['KB', 'MB', 'GB'];
  let index = 0;
  while (size > 10000 && index < units.length - 1) {
    size /= 1024;
    index++;
  }
  const unit = units[index];
  if (unit === 'KB') return `${Math.round(size)} KB`;
  if (unit === 'MB') return `${size >= 100 ? Math.round(size) : Math.round(size * 10) / 10} MB`;
  return `${size >= 100 ? Math.round(size) : Math.round(size * 100) / 100} GB`;
};

export const dateUtcToString = (value: string | number | Date, options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'numeric', day: 'numeric' }, location = []) =>
  new Date(value).toLocaleDateString(location, options);

export const timeUtcToString = (value: string | number | Date, options: Intl.DateTimeFormatOptions = { minute: '2-digit', hour: '2-digit' }, location = []) =>
  new Date(value).toLocaleTimeString(location, options);

export const addZero = (value: number) => (value >= 10 ? value : `0${value}`);

export const secToTime = (seconds: number) => {
  
  
  const d = Math.floor(((seconds % 31536000) % 2628000) / 86400);
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${d ? d + ' days ' : ''} ${addZero(h)}:${addZero(m)}:${addZero(s)}`;
};

export const arrToStr = (v: number[]) => v.join('.');
export const strToArr = (v: string) => v.split('.').map((i) => +i);

export const randomString = (l = 6) => [...Array(l)].map(() => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[(Math.random() * 62) | 0]).join('');
