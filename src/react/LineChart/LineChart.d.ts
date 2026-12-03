import * as React from 'react';
export interface LineChartProps {
  /** One value per point, in order (e.g. per day). */
  values: number[];
  /** One label per point (dates): used in the tooltip, the axis and the sr-only table. */
  labels?: string[];
  /** Accessible name of the chart; also the caption of the sr-only table. */
  label: string;
  /** Line colour. brand = --color-accent-solid (as Sparkline). Default 'brand'. */
  tone?: 'brand' | 'success' | 'warning' | 'danger';
  /** Plot height in px (axis below it is extra). Default 104. */
  height?: number;
  /** Value formatter for the tooltip, scale and table. Default toLocaleString(). */
  format?: (v: number) => string;
  /** Date axis under the plot (5 evenly spaced labels). Default true when labels are given. */
  axis?: boolean;
  /** Dotted grid with the scale on the right (max and half). Default true. */
  scale?: boolean;
  className?: string;
}
/** Daily series across the card (L-73): monotone curve, tone gradient, end dot, dotted grid + scale, date axis, hover tooltip, sr-only table. */
export declare const LineChart: React.FC<LineChartProps>;
export default LineChart;
