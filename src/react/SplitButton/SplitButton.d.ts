import * as React from 'react';
export type SplitButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';
export interface SplitButtonProps {
  /** Label of the main action. */ children: React.ReactNode;
  /** The main action. */ onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** The menu: <MenuItem> and <MenuSeparator>. */ menu: React.ReactNode;
  /** Default 'primary'. */ variant?: SplitButtonVariant;
  /** xs=24, sm=32, md=40 (default), lg=48. */ size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Leading icon of the main action. */ icon?: React.ReactNode;
  /** Disables both halves. */ disabled?: boolean;
  /** Spinner on the main action; the menu stays available. */ loading?: boolean;
  /** Accessible name of the toggle. Default 'More options'. */ toggleLabel?: string;
  /** Accessible name of the menu. Default: toggleLabel. */ menuLabel?: string;
  /** Edge of the control the menu lines up with. Default 'end'. */ align?: 'start' | 'end';
  /** Names the group for assistive tech. */ 'aria-label'?: string;
  className?: string;
  type?: 'button' | 'submit';
}
/** Main action + menu toggle in one control (L-451). */
export declare const SplitButton: React.FC<SplitButtonProps>;
export default SplitButton;
