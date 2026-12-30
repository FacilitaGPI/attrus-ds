import * as React from 'react';

/** ATTRUS ProgressRing (L-186) — how far a task is, as a ring with the count in the middle.
    Tones: brand · warning (waits on the client) · success · pending (someone else's turn:
    dashed track, nothing filled, e.g. an hourglass in the middle). Decorative unless it gets
    a `label`, then it is a progressbar. preview/components/progress-ring.css */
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

export const ProgressRing: React.FC<ProgressRingProps> = ({ value = 0, max = 100, tone = 'brand', size = 'md', children, label, valueText, className, style, ...rest }) => {
  const safeMax = max > 0 ? max : 100;
  const v = Math.max(0, Math.min(safeMax, value));
  const pct = (v / safeMax) * 100;
  const pending = tone === 'pending';
  const text = children ?? (pending ? null : safeMax === 100 ? `${Math.round(v)}%` : `${v}/${safeMax}`);
  const cls = ['progress-ring', tone !== 'brand' && 'is-' + tone, size === 'sm' && 'is-sm', !pending && pct <= 0 && 'is-empty', className].filter(Boolean).join(' ');
  const a11y = label
    ? {
        role: 'progressbar',
        'aria-label': label,
        'aria-valuemin': 0,
        'aria-valuemax': safeMax,
        ...(pending ? {} : { 'aria-valuenow': v, 'aria-valuetext': valueText ?? `${v} of ${safeMax}` }),
      }
    : { 'aria-hidden': true as const };
  return (
    <span className={cls} style={{ ['--progress-ring-value' as string]: pct, ...style } as React.CSSProperties} {...a11y} {...rest}>
      <svg viewBox="0 0 52 52" aria-hidden="true" focusable="false">
        <circle className="progress-ring-track" cx="26" cy="26" r="21" />
        <circle className="progress-ring-fill" cx="26" cy="26" r="21" pathLength={100} />
      </svg>
      {text != null ? <span className="progress-ring-text" aria-hidden="true">{text}</span> : null}
    </span>
  );
};

export default ProgressRing;
