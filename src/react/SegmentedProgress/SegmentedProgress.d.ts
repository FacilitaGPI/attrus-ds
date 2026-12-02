import * as React from 'react';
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
/** Progress by module (L-44): 3px line per segment + overline-mono label; current in accent, the rest neutral. Current segment carries aria-current="step". */
export declare const SegmentedProgress: React.FC<SegmentedProgressProps>;
export default SegmentedProgress;
