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

export declare const Button: React.FC<ButtonProps>;
export default Button;

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  /** Names the cluster for assistive tech. */
  'aria-label': string;
}

export declare const ButtonGroup: React.FC<ButtonGroupProps>;
