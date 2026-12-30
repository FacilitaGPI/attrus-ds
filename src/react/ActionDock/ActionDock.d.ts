import * as React from 'react';

export interface ActionDockNav {
  onPrev?: () => void;
  onNext?: () => void;
  /** Accessible names of the arrows. Defaults "Previous" / "Next". */
  prevLabel?: string;
  nextLabel?: string;
  /** At the ends of the list. */
  prevDisabled?: boolean;
  nextDisabled?: boolean;
  /** Position text next to the arrows — "2 of 3". */
  position?: React.ReactNode;
}

export interface ActionDockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The actions — `<Button size="sm" shortcut="A">`. Main action last. */
  children?: React.ReactNode;
  /** ↑ ↓ pair to move between items. Omit to hide it. */
  nav?: ActionDockNav;
  /** Listen for the buttons' shortcuts and ↑ ↓. Default true. A key runs the dock button whose
      aria-keyshortcuts matches; it follows disabled, and never fires in an editable field, a
      menu / listbox / grid, with a modal or anchored menu open, or with ⌘ / Ctrl / Alt held. */
  shortcuts?: boolean;
  /** 'sticky' (default): held at the foot of the scrolling parent · 'static': in the flow. */
  position?: 'sticky' | 'static';
  /** Names the group. Default "Actions". */
  'aria-label'?: string;
}

/** Floating action bar at the foot of a Panel (L-474). Last child of the Panel body; sticky,
    never covers the last item; a fixed full-width bar below 720px. Sets body[data-action-dock]. */
export declare const ActionDock: React.FC<ActionDockProps>;
/** The ActionDock shortcut rules, for pages that listen for their own keys. */
export declare function shortcutAllowed(e: KeyboardEvent): boolean;
export default ActionDock;
