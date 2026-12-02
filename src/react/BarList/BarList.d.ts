import * as React from 'react';
export interface BarListSegment { value: number; /** CSS colour; default dataviz-cat-N by position. */ color?: string; label: string; }
export interface BarListRow {
  key: string;
  label: React.ReactNode;
  /** Before the label: a Flag, TrackBadge, Icon… */
  lead?: React.ReactNode;
  /** Stacked bar. Use either segments or value. */
  segments?: BarListSegment[];
  /** Simple bar (one colour, `color` prop). */
  value?: number;
  /** Replaces the value + % on the right. */
  aside?: React.ReactNode;
}
export interface BarListProps {
  rows: BarListRow[];
  /** Accessible name; also the caption of the sr-only table. */
  label: string;
  /** Legend under the list. true = built from the first stacked row's segment labels; or pass items. */
  legend?: boolean | { label: string; color?: string }[];
  /** Common scale: a row of this total fills the track. Default = the largest row total. */
  max?: number;
  /** Rows become buttons. */
  onRowClick?: (key: string) => void;
  /** Value formatter. Default toLocaleString(). */
  format?: (v: number) => string;
  /** Show each row's share of the sum of all rows. Default true. */
  percent?: boolean;
  /** Colour of simple bars. Default var(--dataviz-cat-1). */
  color?: string;
  /** Width of the label column (any CSS length). Default 32%. */
  labelWidth?: string;
  className?: string;
}
/** Horizontal bars, one per row (L-58): stacked or simple, common scale, value + %, tooltip per segment, clickable rows, sr-only table. */
export declare const BarList: React.FC<BarListProps>;
export default BarList;
