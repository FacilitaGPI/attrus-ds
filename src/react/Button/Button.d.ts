import * as React from 'react';

/** `danger-ghost` — destructive inside chrome (toolbars, table rows); dialogs keep `danger-outline` / `danger`. */
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger' | 'danger-outline' | 'danger-ghost' | 'success' | 'link' | 'inverse';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual emphasis. Default: 'primary'. */
  variant?: ButtonVariant;
  /** Control height: xs=24, sm=32, md=40 (default), lg=48. */
  size?: ButtonSize;
  /** Square, label-less button. `aria-label` is required. */
  iconOnly?: boolean;
  /** Shows the canonical spinner and disables interaction. */
  loading?: boolean;
  /** Leading slot — typically an <Icon/>. */
  icon?: React.ReactNode;
  /** Trailing slot — e.g. a chevron. */
  iconRight?: React.ReactNode;
  /** On dark/brand panels: remaps ghost/secondary to the inverse foreground scale (`.on-inverse`). */
  onInverse?: boolean;
  /** Keyboard shortcut drawn as a `Kbd` after the label (N-07 · L-469): "A", "⌘↵", "Ctrl+K".
      Sets `aria-keyshortcuts`; the chip is aria-hidden. Tone follows the variant (on-solid in
      primary / danger / success, inverse with onInverse). Drawing only — the page listens. */
  shortcut?: string;
  /** Why the button is unavailable (L-146). It looks disabled but uses aria-disabled (not
      disabled): it stays in the Tab order, click and Enter do nothing, and hover / focus show
      this text in a Tooltip, tied to the button (aria-describedby). Use it when a disabled
      button blocks a flow. */
  disabledReason?: React.ReactNode;
  /** Side of the disabledReason tooltip. Default 'top'. */
  reasonPlacement?: 'top' | 'bottom';
}

export declare const Button: React.FC<ButtonProps>;
export declare const ButtonGroup: React.FC<React.HTMLAttributes<HTMLDivElement>>;
export default Button;

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  /** Names the cluster for assistive tech. */
  'aria-label': string;
}

export declare const ButtonGroup: React.FC<ButtonGroupProps>;
