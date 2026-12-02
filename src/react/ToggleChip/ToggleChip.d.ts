import * as React from 'react';

export interface ToggleChipProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'onToggle'> {
  children?: React.ReactNode;
  /** Leading icon: Icon, svg, Flag or any node. Centred on the chip (L-131). */
  icon?: React.ReactNode;
  /** Trailing count. */
  count?: React.ReactNode;
  /** On state (controlled) — drives aria-pressed. */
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

export declare const ToggleChip: React.FC<ToggleChipProps>;

export interface ToggleChipGroupProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

export declare const ToggleChipGroup: React.FC<ToggleChipGroupProps>;

export default ToggleChip;
