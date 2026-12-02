import * as React from 'react';

/** ATTRUS SegmentedProgress (L-44) — progress by module: one 3px line per segment with an
    overline-mono label under it. The current segment is accent, done and todo are neutral
    (done one step darker). Not a Stepper (no numbered marker) and not a ProgressBar
    (not continuous). preview/components/primitives.css .seg-progress. */
export type SegmentedProgressState = 'todo' | 'current' | 'done';
export interface SegmentedProgressSegment {
  /** Shown in caps mono under the line. */
  label: React.ReactNode;
  /** Default 'todo'. One segment should be 'current'. */
  state?: SegmentedProgressState;
}
export interface SegmentedProgressProps extends React.OlHTMLAttributes<HTMLOListElement> {
  segments: SegmentedProgressSegment[];
  /** Accessible name of the list. Default "Progress". */
  label?: string;
  /** Screen-reader suffix for done segments. Default "completed". */
  doneLabel?: string;
  /** Hide the labels and keep the lines (tight headers, phones). */
  hideLabels?: boolean;
  /** neutral (default): current in accent, done one neutral step darker ·
      status (L-112): done green, current amber, todo grey. */
  tone?: 'neutral' | 'status';
}

export const SegmentedProgress: React.FC<SegmentedProgressProps> = ({ segments, label = 'Progress', doneLabel = 'completed', hideLabels = false, tone = 'neutral', className, ...rest }) => (
  <ol className={['seg-progress', hideLabels ? 'is-bare' : '', tone === 'status' ? 'is-status' : '', className || ''].filter(Boolean).join(' ')} aria-label={label} {...rest}>
    {segments.map((s, i) => {
      const st = s.state || 'todo';
      return (
        <li key={i} className={'seg-progress-item is-' + st} aria-current={st === 'current' ? 'step' : undefined}>
          <span className="seg-progress-bar" aria-hidden="true" />
          <span className="seg-progress-lbl">{s.label}{st === 'done' ? <span className="sr-only">{' (' + doneLabel + ')'}</span> : null}</span>
        </li>
      );
    })}
  </ol>
);
export default SegmentedProgress;
