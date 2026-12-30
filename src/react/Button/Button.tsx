import * as React from 'react';
import { Kbd, splitShortcut, toKeyShortcuts } from '../Kbd/Kbd';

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
  /** Keyboard shortcut drawn as a `Kbd` after the label (N-07 · L-469): "A", "⌘↵", "Ctrl+K".
      Sets `aria-keyshortcuts` on the button (the chip itself is aria-hidden, so the name stays
      the label). The chip tone follows the variant: on-solid in primary / danger / success,
      inverse with `onInverse`, default otherwise. The Button only draws the key — the page (or
      `ActionDock`) listens for it. */
  shortcut?: string;
  /** Why the button is unavailable (L-146). It looks disabled but uses aria-disabled (not
      disabled): it stays in the Tab order, click and Enter do nothing, and hover / focus show
      this text in a Tooltip, tied to the button (aria-describedby). Use it when a disabled
      button blocks a flow. */
  disabledReason?: React.ReactNode;
  /** Side of the disabledReason tooltip. Default 'top'. */
  reasonPlacement?: 'top' | 'bottom';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  loading = false,
  icon,
  iconRight,
  shortcut,
  onInverse = false,
  disabledReason,
  reasonPlacement = 'top',
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  const reasonId = React.useId();
  const cls = [
    'btn',
    `btn-${variant}`,
    size !== 'md' ? `btn-${size}` : '',
    iconOnly ? 'btn-icon' : '',
    loading ? 'is-loading' : '',
    onInverse ? 'on-inverse' : '',
    disabledReason != null ? 'is-disabled' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');
  const kbdTone = variant === 'primary' || variant === 'danger' || variant === 'success' ? 'on-solid' : onInverse ? 'inverse' : 'default';
  const kbd = shortcut && !iconOnly
    ? <Kbd className="btn-kbd" tone={kbdTone} size={size === 'xs' ? 'sm' : 'md'} keys={splitShortcut(shortcut)} aria-hidden="true" />
    : null;
  const keyshortcuts = shortcut ? toKeyShortcuts(shortcut) : undefined;

  if (disabledReason != null) {
    const { onClick, ...other } = rest as any;
    return (
      <span className="tooltip-target btn-reason">
        <button
          type={type}
          className={cls}
          aria-disabled="true"
          aria-describedby={reasonId}
          aria-keyshortcuts={keyshortcuts}
          onClick={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.preventDefault(); }}
          {...other}
        >
          {icon}
          {children}
          {kbd}
          {iconRight}
        </button>
        <span id={reasonId} role="tooltip" className={'tooltip tooltip-' + reasonPlacement}>{disabledReason}</span>
      </span>
    );
  }

  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} aria-keyshortcuts={keyshortcuts} {...rest}>
      {icon}
      {children}
      {kbd}
      {iconRight}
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
