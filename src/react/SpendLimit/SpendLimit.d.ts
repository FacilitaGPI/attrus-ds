import * as React from 'react';

export type SpendLimitState = 'none' | 'below' | 'alert' | 'over';

/** Visible texts. Override to translate or to say what happens at the limit. */
export interface SpendLimitLabels {
  /** State pill. `reached` is spend equal to the limit, `over` is spend above it. */
  none: string;
  below: string;
  alert: string;
  reached: string;
  over: string;
  /** Text under the bar. */
  summary: (spent: string, limit: string, percent: number) => string;
  alertAt: (percent: number) => string;
  noLimit: (spent: string) => string;
}

export interface SpendLimitProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Card heading; also names the progress bar. */
  title: React.ReactNode;
  /** Amount spent. Negative or not finite counts as 0. */
  spent: number;
  /** Null, absent, zero, negative or not finite means no limit: no bar is drawn. */
  limit?: number | null;
  /** Alert threshold, % of the limit, above 0 up to 100. Anything else: no alert. */
  alertAt?: number | null;
  /** Amount to text. Default "$1,234.50". */
  formatAmount?: (amount: number) => string;
  labels?: Partial<SpendLimitLabels>;
  /** Limit fields (Input, Combobox, a `.spend-limit-actions` row), shown under the bar. */
  children?: React.ReactNode;
}

export declare const SpendLimit: React.FC<SpendLimitProps>;
export default SpendLimit;
