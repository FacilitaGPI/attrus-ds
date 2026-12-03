import * as React from 'react';

/**
 * ATTRUS ToggleChip — typed wrapper over the canonical `.toggle-chip`
 * (preview/components/toggle-chip.css): a chip that is a FORM CONTROL.
 *
 * Use for multi-select filters, tag pickers and preference pills. Do NOT use
 * `.chip` (that is a removable token, it ships `.chip-x`) or `.pill.interactive`
 * (that is a status pill) for selection.
 *
 * Renders a `<button aria-pressed>` by default — the accessible pattern for a
 * toggle. Provide `name` to render a hidden checkbox instead (form submission).
 */
export interface ToggleChipProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'onToggle'> {
  children?: React.ReactNode;
  /** Leading icon. */
  icon?: React.ReactNode;
  /** Trailing count. */
  count?: React.ReactNode;
  pressed?: boolean;
  onToggle?: (next: boolean) => void;
  disabled?: boolean;
  /** Control scale (L-64, 1.6.0): md 40 (default) · sm 32 · xs 24. Was md 32 · sm 24 in 1.5 —
      to keep a 1.5 chip, pass "xs" where it had "sm" and "sm" where it had none. */
  size?: 'md' | 'sm' | 'xs';
  /** Dark-surface treatment. */
  onInverse?: boolean;
  /** "Selected and removable" chip (L-131): selected tone, an X after the label, and the
      whole chip removes it on click (no aria-pressed, it does not toggle). */
  onRemove?: () => void;
  /** Accessible name when onRemove is set. Default "Remove " + the label (when it is a string). */
  removeLabel?: string;
}

export const ToggleChip: React.FC<ToggleChipProps> = ({
  children,
  icon,
  count,
  pressed = false,
  onToggle,
  disabled = false,
  size = 'md',
  onInverse = false,
  onRemove,
  removeLabel,
  className,
  ...rest
}) => {
  const parts = icon != null || !!onRemove;
  const cls = [
    'toggle-chip',
    size === 'sm' ? 'toggle-chip-sm' : size === 'xs' ? 'toggle-chip-xs' : '',
    onInverse ? 'on-inverse' : '',
    parts ? 'has-parts' : '',
    onRemove ? 'is-removable is-on' : '',
    className || '',
  ].filter(Boolean).join(' ');

  const countEl = count != null ? <span className="toggle-chip-count">{count}</span> : null;
  // With an icon or a remove X, the chip row is centred (flex) and only label + count keep
  // the shared baseline (L-18) inside .toggle-chip-text, so the icon centres on the chip
  // instead of riding the text line (L-131).
  const body = parts ? (
    <React.Fragment>
      {icon != null ? <span className="toggle-chip-icon" aria-hidden="true">{icon}</span> : null}
      <span className="toggle-chip-text">{children}{countEl}</span>
      {onRemove ? <span className="toggle-chip-x" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></span> : null}
    </React.Fragment>
  ) : (
    <React.Fragment>{children}{countEl}</React.Fragment>
  );
  if (onRemove) {
    return (
      <button
        type="button"
        className={cls}
        disabled={disabled}
        aria-label={removeLabel || (typeof children === 'string' ? 'Remove ' + children : undefined)}
        onClick={onRemove}
        {...rest}
      >
        {body}
      </button>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={() => onToggle?.(!pressed)}
      {...rest}
    >
      {body}
    </button>
  );
};

export interface ToggleChipGroupProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

export const ToggleChipGroup: React.FC<ToggleChipGroupProps> = ({ children, className, ...rest }) => (
  <div className={['toggle-chip-group', className || ''].filter(Boolean).join(' ')} role="group" {...rest}>
    {children}
  </div>
);

export default ToggleChip;
