import * as React from 'react';
export interface AnchorRect { top: number; bottom: number; left: number; right: number }
export interface PanelDimensions { width: number; height: number }
export interface PanelPlacementOptions {
  /** Space between the anchor and the panel, in px. Default 4. */ gap?: number;
  /** Which edge of the anchor the panel lines up with. Default 'start'. */ align?: 'start' | 'end';
  /** Open above when it does not fit below and above has more room. Default true. */ flip?: boolean;
  /** Room kept free at the edge of the visible area when deciding to flip. Default 8. */ margin?: number;
  /** With align 'start': keep the panel's end edge this many px inside the window. Default off. */ clampEnd?: number;
  /** Keep the panel inside the window sideways, `margin` px from its edges. Default true. */ contain?: boolean;
}
export interface PanelPosition {
  placement: 'bottom' | 'top';
  /** The edge not in use is 'auto'. */ top: number | 'auto'; bottom: number | 'auto'; left: number | 'auto'; right: number | 'auto';
}
/** The pure rule (L-426): fixed coordinates for a panel opened from `anchor`. */
export declare function placePanel(anchor: AnchorRect, panel: PanelDimensions, viewport: { width: number; height: number },
  options?: PanelPlacementOptions, area?: AnchorRect): PanelPosition;
/** The window cut by every ancestor of `el` whose overflow clips. */
export declare function visibleArea(el: Element): AnchorRect;
export interface UsePanelPositionOptions extends PanelPlacementOptions {
  /** What the flip is measured against. Default 'viewport'. */ boundary?: 'viewport' | 'clipping-ancestors';
}
/** placePanel while open; follows scroll and resize. Null while closed or without an anchor. */
export declare function usePanelPosition(open: boolean, anchor: HTMLElement | null | undefined,
  panel: React.RefObject<HTMLElement | null>, options?: UsePanelPositionOptions): PanelPosition | null;
