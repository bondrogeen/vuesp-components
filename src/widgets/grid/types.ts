import type { Component } from 'vue';

export interface IWidgetGridItem {
  id: string;
  component: Component;
  props?: Record<string, unknown>;
  /** Width in the base 12-column model. */
  w?: number;
  /** Height in row units. */
  h?: number;
  fullWidthOnMobile?: boolean;
}

export interface IWidgetGridBreakpoint {
  /** Maximum container width for this column count. */
  w: number;
  columns: number;
}

export interface IWidgetGridProps {
  items: IWidgetGridItem[];
  breakpoints?: IWidgetGridBreakpoint[];
  rowHeight?: number;
  gap?: 2 | 3 | 4 | 6;
}
