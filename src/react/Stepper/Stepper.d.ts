import * as React from 'react';

export type StepState = 'todo' | 'current' | 'done' | 'error' | 'skipped';

export interface StepItem {
  key: string;
  label: React.ReactNode;
  help?: React.ReactNode;
  state?: StepState;
  /** Keeps aria-current="step" when the current step shows another state (error). */
  current?: boolean;
}

export interface StepperProps extends React.OlHTMLAttributes<HTMLOListElement> {
  steps: StepItem[];
  vertical?: boolean;
  compact?: boolean;
  /** Type scale for the label + helper, independent of marker density.
      Composes with `compact`: geometry and type are separate axes. */
  labelSize?: 'sm' | 'md' | 'lg';
  /** Minimal capsule+label variant (.is-rule) for tight headers. */
  rule?: boolean;
  /** ≤640px: hide labels, keep markers (.is-collapse-sm). */
  collapseOnMobile?: boolean;
  /** Step click (e.g. jump back to a done step). */
  onStepClick?: (key: string) => void;
  /** Which steps respond to onStepClick (L-122). 'done' (default): done and error steps, except an error step with `current`. 'all': every step. The whole step (marker + label + help) is one real button
      with hover, visible focus, Enter and Space. */
  clickable?: 'done' | 'all';
  /** The step whose detail is open (L-122): subtle background, label in default ink, bold.
      Separate from the current step; its button carries aria-current="true". */
  selectedKey?: string;
}

export declare const Stepper: React.FC<StepperProps>;
export default Stepper;
