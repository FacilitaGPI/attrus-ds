import * as React from 'react';

/** ATTRUS panel position (L-426) — one rule for a panel that opens from a control
    (menu, popover, date panel): fixed coordinates from the anchor's rect, under it
    with a gap, lined up with its start or end edge, flipped above when it does not
    fit below and above has more room, and re-placed on scroll and resize.

    `placePanel` is the pure rule; `usePanelPosition` runs it while the panel is open.
    The defaults are the DropdownMenu rule (L-132), so moving a component onto this
    utility does not change where it opens. */

export interface AnchorRect { top: number; bottom: number; left: number; right: number }
export interface PanelDimensions { width: number; height: number }

export interface PanelPlacementOptions {
  /** Space between the anchor and the panel, in px. Default 4. */
  gap?: number;
  /** Which edge of the anchor the panel lines up with. Default 'start'. */
  align?: 'start' | 'end';
  /** Open above when the panel does not fit below and above has more room. Default true. */
  flip?: boolean;
  /** Room kept free at the edge of the visible area when deciding to flip, in px. Default 8. */
  margin?: number;
  /** With align 'start': keep the panel's end edge this many px inside the window
      (it shifts left instead of running off the right edge). Default: off. */
  clampEnd?: number;
  /** Keep the panel inside the window sideways, `margin` px from its edges: a panel
      lined up with a control near the other edge shifts back in instead of running
      off-screen. Default true (only takes effect once the panel has a width). */
  contain?: boolean;
}

export interface PanelPosition {
  /** Where the panel ended up. */
  placement: 'bottom' | 'top';
  /** The edge not in use is 'auto', so a stylesheet `top` (the .menu default) cannot
      override an inline `bottom` and pin a flipped panel back under the anchor. */
  top: number | 'auto';
  bottom: number | 'auto';
  left: number | 'auto';
  right: number | 'auto';
}

/** The pure rule. `area` is the visible area the flip is measured against
    (the window, or the window cut by the ancestors that clip — see visibleArea);
    `viewport` is the window, which fixed coordinates are relative to. */
export function placePanel(
  anchor: AnchorRect,
  panel: PanelDimensions,
  viewport: { width: number; height: number },
  options: PanelPlacementOptions = {},
  area: AnchorRect = { top: 0, left: 0, bottom: viewport.height, right: viewport.width },
): PanelPosition {
  const { gap = 4, align = 'start', flip = true, margin = 8, clampEnd, contain = true } = options;
  const below = area.bottom - anchor.bottom - margin;
  const above = anchor.top - area.top - margin;
  const up = flip && panel.height > 0 && below < panel.height && above > below;
  const pos: PanelPosition = up
    ? { placement: 'top', top: 'auto', bottom: viewport.height - anchor.top + gap, left: 'auto', right: 'auto' }
    : { placement: 'bottom', top: anchor.bottom + gap, bottom: 'auto', left: 'auto', right: 'auto' };
  if (align === 'end') pos.right = viewport.width - anchor.right;
  else pos.left = clampEnd == null ? anchor.left : Math.min(anchor.left, viewport.width - clampEnd - panel.width);
  if (contain && panel.width > 0) {
    const left = pos.left === 'auto' ? viewport.width - (pos.right as number) - panel.width : pos.left;
    const inside = Math.max(margin, Math.min(left, viewport.width - margin - panel.width));
    if (inside !== left) { pos.left = inside; pos.right = 'auto'; }
  }
  return pos;
}

/** The part of the window where `el` can be seen: the window cut by every ancestor
    whose overflow clips (a scrolling body, a card with overflow:hidden). */
export function visibleArea(el: Element): AnchorRect {
  const area: AnchorRect = { top: 0, left: 0, bottom: window.innerHeight, right: window.innerWidth };
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const s = window.getComputedStyle(p);
    if (/(auto|scroll|hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) {
      const r = p.getBoundingClientRect();
      area.top = Math.max(area.top, r.top);
      area.left = Math.max(area.left, r.left);
      area.bottom = Math.min(area.bottom, r.bottom);
      area.right = Math.min(area.right, r.right);
    }
  }
  return area;
}

export interface UsePanelPositionOptions extends PanelPlacementOptions {
  /** What the flip is measured against. 'viewport' (default) is the window;
      'clipping-ancestors' is the window cut by the anchor's scrolling or clipping
      ancestors, so a panel in a pane with a fixed footer opens where it is seen. */
  boundary?: 'viewport' | 'clipping-ancestors';
}

/** Runs placePanel while `open`: before paint, again on the next frame (the panel
    has its real size by then), and on every scroll (any scroller) and resize.
    Returns null while closed or without an anchor. */
export function usePanelPosition(
  open: boolean,
  anchor: HTMLElement | null | undefined,
  panel: React.RefObject<HTMLElement | null>,
  options: UsePanelPositionOptions = {},
): PanelPosition | null {
  const { gap, align, flip, margin, clampEnd, contain, boundary = 'viewport' } = options;
  const [pos, setPos] = React.useState<PanelPosition | null>(null);
  React.useLayoutEffect(() => {
    if (!open || !anchor) { setPos(null); return undefined; }
    const place = () => {
      const el = panel.current;
      const size = { width: el ? el.offsetWidth : 0, height: el ? el.offsetHeight : 0 };
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const area = boundary === 'clipping-ancestors' ? visibleArea(anchor) : undefined;
      setPos(placePanel(anchor.getBoundingClientRect(), size, viewport, { gap, align, flip, margin, clampEnd, contain }, area));
    };
    place();
    const raf = window.requestAnimationFrame(place);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, anchor, gap, align, flip, margin, clampEnd, contain, boundary]);
  return pos;
}
