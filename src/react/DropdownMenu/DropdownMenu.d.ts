import * as React from 'react';
export interface DropdownMenuProps {
  open: boolean;
  onClose: () => void;
  children?: React.ReactNode;
  'aria-label'?: string;
  className?: string;
  style?: React.CSSProperties;
  /** The button that opened the menu (L-132). With it, the menu opens in a portal on <body>,
      fixed under the button (z-index --z-popover), so a card with overflow:hidden or a block
      with its own layer cannot clip it or paint over it. Follows scroll and resize; flips up
      when it does not fit below. A click on the anchor is not an outside click. Without it,
      the menu stays where the product placed it (as before). */
  anchor?: HTMLElement | null;
  /** Which edge of the anchor the menu lines up with. Default 'start'. */
  align?: 'start' | 'end';
}
/** Generic menu: arrows, Esc and outside click close, focus returns. */
export declare const DropdownMenu: React.FC<DropdownMenuProps>;
export interface MenuItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  title: React.ReactNode; description?: React.ReactNode; meta?: React.ReactNode;
  /** CSS colour of a 7px dot. */ dot?: string; icon?: React.ReactNode; danger?: boolean;
  /** The current choice (menuitemradio). */ selected?: boolean;
}
export declare const MenuItem: React.FC<MenuItemProps>;
export declare const MenuSeparator: React.FC;
export default DropdownMenu;
