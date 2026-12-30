import * as React from 'react';

export type DrawerSide = 'right' | 'left' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface DrawerProps {
  open: boolean;
  onClose?: () => void;
  side?: DrawerSide;
  /** Width preset for right/left drawers. */
  size?: DrawerSize;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** 40×40 header lead tile — caller sets bg/color via leadStyle. */
  lead?: React.ReactNode;
  leadStyle?: React.CSSProperties;
  /** Sticky footer row — canonical Buttons. 
   * Footer buttons: default size. On phones they stack, full width, at
   * `--control-h-lg`. */
  footer?: React.ReactNode;
  /** Left-side footer aux (total, agreement note) — switches the footer to space-between. */
  footerAux?: React.ReactNode;
  /** Second header row (search pill, tabs) — `.drawer-header-extra`. */
  headerExtra?: React.ReactNode;
  /** Tight header chrome for utility drawers (`.drawer-header.is-dense`). */
  denseHeader?: boolean;
  /** Drag handle bar (bottom drawers) — swipe-down past ~80px dismisses. */
  handle?: boolean;
  /** Gallery/doc rendering: panel only (no scrim), overlay behaviours off
      (focus trap, scroll-lock, Esc). Position it inside a relative frame. */
  static?: boolean;
  /** L-173 · `false` = non-modal: no scrim, no focus trap, no scroll-lock — the
      page behind stays clickable. Same portal, position and slide as the modal
      drawer; Esc still closes; `role="dialog"` without `aria-modal`; focus goes
      to the panel, not to its first button. Under 768px it falls back to the
      modal, full-screen drawer. Default: true. */
  modal?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export declare const Drawer: React.FC<DrawerProps>;
export default Drawer;
