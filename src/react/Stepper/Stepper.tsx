import * as React from 'react';

/**
 * ATTRUS Stepper — typed wrapper over the canonical `.stepper` flow
 * indicator (preview/components/stepper.css). States: todo / current /
 * done / error / skipped. Orientations: horizontal (default), vertical.
 * Density: compact. Minimal: rule (4px capsule, mono labels).
 * Label type scale: labelSize sm | md | lg — a separate axis from density, so a
 * compact stepper can still carry a large label.
 */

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

const CheckGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const XGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const Stepper: React.FC<StepperProps> = ({
  steps,
  vertical = false,
  compact = false,
  labelSize,
  rule = false,
  collapseOnMobile = false,
  onStepClick,
  clickable: clickMode = 'done',
  selectedKey,
  className,
  ...rest
}) => {
  const cls = [
    'stepper',
    vertical ? 'is-vertical' : '',
    compact ? 'is-compact' : '',
    labelSize ? 'stepper-label-' + labelSize : '',
    rule ? 'is-rule' : '',
    collapseOnMobile ? 'is-collapse-sm' : '',
    onStepClick ? 'is-clickable' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <ol className={cls} {...rest}>
      {steps.map((s, i) => {
        const state = s.state || 'todo';
        const stepCls = ['step', state !== 'todo' ? `is-${state}` : ''].filter(Boolean).join(' ');
        const marker =
          state === 'done' ? <CheckGlyph /> : state === 'error' ? <XGlyph /> : <span>{i + 1}</span>;
        const clickable = !!onStepClick && (clickMode === 'all' || state === 'done' || (state === 'error' && !s.current));
        const selected = selectedKey != null && s.key === selectedKey;
        const inner = (
          <React.Fragment>
            <span className="step-marker">{marker}</span>
            <span className="step-body">
              <span className="step-label">{s.label}</span>
              {s.help != null ? <span className="step-help">{s.help}</span> : null}
            </span>
          </React.Fragment>
        );
        return (
          <li key={s.key} className={[stepCls, selected ? 'is-selected' : ''].filter(Boolean).join(' ')} aria-current={state === 'current' || s.current ? 'step' : undefined}>
            {clickable ? (
              <button type="button" className="step-hit" aria-current={selected ? 'true' : undefined} onClick={() => onStepClick!(s.key)}>{inner}</button>
            ) : inner}
          </li>
        );
      })}
    </ol>
  );
};

export default Stepper;
