import type { IBlockBindings, IBlockField } from './types';

export const decodeBindingLiteral = (value: string): string => {
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(value);

      return typeof parsed === 'string' ? parsed : value;
    } catch {
      return value;
    }
  }

  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1);

  return value;
};

export const getFieldBinding = (field: IBlockField, bindings: IBlockBindings): string => {
  const binding = bindings[field.key];

  if (typeof binding !== 'string') return field.plain ? String(field.default ?? '') : '';

  return field.plain ? decodeBindingLiteral(binding) : binding;
};

export const setFieldBinding = (field: IBlockField, bindings: IBlockBindings, value: string): void => {
  if (!value.trim()) {
    delete bindings[field.key];

    return;
  }

  bindings[field.key] = field.plain ? JSON.stringify(value) : value;
};
