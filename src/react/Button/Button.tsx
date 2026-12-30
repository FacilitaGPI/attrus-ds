import * as React from 'react';

/**
 * ATTRUS Button — typed wrapper over the canonical `.btn` system
 * (preview/components/buttons.css). The CSS stays the single source
 * of visual truth; this component only composes class names.
 */

export type ButtonVariant =
  | 'primary'        /* brand fill — main action */
  | 'secondary'      /* neutral fill + hairline border — alternative actions */
  | 'tertiary'       /* soft neutral fill, borderless — quiet affirmative */
  | 'ghost'          /* nothing until hover — toolbars, table rows */
  | 'danger'         /* destructive solid */
  | 'danger-outline' /* destructive contextual — outline, surface bg */
  | 'danger-ghost'   /* destructive inside chrome — toolbars, table rows; danger-outline stays for dialogs */
  | 'success'        /* strong positive (rare) */
  | 'link'           /* looks like an inline text link */
  | 'inverse';       /* white on dark/brand panels */

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual emphasis. Default: 'primary'. */
  variant?: ButtonVariant;
  /** Control height: xs=24, sm=32, md=40 (default), lg=48. */
  size?: ButtonSize;
  /** Square, label-less button. `aria-label` is REQUIRED — an icon-only
      control has no text node, so without it the button is unnamed to a screen
      reader. That requirement is why this is a prop and not a bare class. */
  iconOnly?: boolean;
  /** Shows the canonical spinner and disables interaction. */
  loading?: boolean;
  /** Leading slot — typically an <Icon/>. */
  icon?: React.ReactNode;
  /** Trailing slot — e.g. a chevron. */
  iconRight?: React.ReactNode;
  /** On dark/brand panels: remaps ghost/secondary to the inverse foreground
   *  scale (`.on-inverse`). Only meaningful with variant 'ghost' | 'secondary'. */
  onInverse?: boolean;
  /** Why the button is unavailable (L-146). It looks disabled but uses aria-disabled (not
      disabled): it stays in the Tab order, click and Enter do nothing, and hover / focus show
      this text in a Tooltip, tied to the button (aria-describedby). Use it when a disabled
      button blocks a flow. */
  disabledReason?: React.ReactNode;
  /** Side of the disabledReason tooltip. Default 'top'. */
  reasonPlacement?: 'top' | 'bottom';
  /** Counter badge on the top-right corner (L-174): inverse chip, 18px tall, mono. It is part of
      the button's text, so the accessible name reads "Request 3"; pass `aria-label` on the button
      (required with `iconOnly`) to name it in full, e.g. "Request, 3 items". */
  count?: number | string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  loading = false,
  icon,
  iconRight,
  onInverse = false,
  disabledReason,
  reasonPlacement = 'top',
  count,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  const reasonId = React.useId();
  const badge = count != null ? <span className="btn-count">{count}</span> : null;
  const cls = [
    'btn',
    `btn-${variant}`,
    size !== 'md' ? `btn-${size}` : '',
    iconOnly ? 'btn-icon' : '',
    loading ? 'is-loading' : '',
    onInverse ? 'on-inverse' : '',
    disabledReason != null ? 'is-disabled' : '',
    count != null ? 'has-count' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');

  if (disabledReason != null) {
    const { onClick, ...other } = rest as any;
    return (
      <span className="tooltip-target btn-reason">
        <button
          type={type}
          className={cls}
          aria-disabled="true"
          aria-describedby={reasonId}
          onClick={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.preventDefault(); }}
          {...other}
        >
          {icon}
          {children}
          {iconRight}
          {badge}
        </button>
        <span id={reasonId} role="tooltip" className={'tooltip tooltip-' + reasonPlacement}>{disabledReason}</span>
      </span>
    );
  }

  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {icon}
      {children}
      {iconRight}
      {badge}
    </button>
  );
};

export default Button;

/** Segmented / toolbar cluster — children must be <Button>s (`.btn-group`):
 *  outer corners pill-rounded, inner seams collapsed. */
export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  /** Names the cluster for assistive tech — "View mode", "Alignment". */
  'aria-label': string;
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({ className, children, ...rest }) => (
  <div role="group" className={['btn-group', className || ''].filter(Boolean).join(' ')} {...rest}>
    {children}
  </div>
);
