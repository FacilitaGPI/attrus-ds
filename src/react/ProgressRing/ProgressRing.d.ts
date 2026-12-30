import * as React from 'react';
export type ProgressRingTone = 'brand' | 'warning' | 'success' | 'pending';
export interface ProgressRingProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Done so far, 0..max. Ignored when tone="pending". */
  value?: number;
  /** Default 100. With max ≠ 100 the middle reads "value/max"; with 100 it reads "value%". */
  max?: number;
  /** brand (default) · warning (waits on the client) · success · pending (someone else's turn: dashed track, nothing filled). */
  tone?: ProgressRingTone;
  /** md = 52px (default) · sm = 36px. */
  size?: 'sm' | 'md';
  /** Middle content instead of the count, e.g. an hourglass icon while someone else works. */
  children?: React.ReactNode;
  /** Accessible name. With it the ring is a progressbar; without it, it is decorative (aria-hidden) and the text next to it says the progress. */
  label?: string;
  /** Screen-reader value text, e.g. "2 of 5 steps". Default "value of max". */
  valueText?: string;
}
export declare const ProgressRing: React.FC<ProgressRingProps>;
export default ProgressRing;
