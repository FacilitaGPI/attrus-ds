import * as React from 'react';

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface SpinnerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** sm 14 · md 16 (default) · lg 20 · xl 32 */
  size?: SpinnerSize;
  /** Screen-reader text when there are no children. Default "Loading". */
  label?: string;
  /** The wait in words, shown next to the ring. */
  children?: React.ReactNode;
  /** Ring above the text, centred — for a panel or page that waits. */
  block?: boolean;
  /** On a dark surface. */
  inverse?: boolean;
  /** Take the colour of the surrounding text instead of the accent. */
  currentColor?: boolean;
}

/** Indeterminate wait: role=status, ring aria-hidden, the wait in words. */
export declare const Spinner: React.FC<SpinnerProps>;
export default Spinner;
