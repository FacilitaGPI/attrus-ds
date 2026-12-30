import * as React from 'react';
import { Button } from '../Button/Button';

/**
 * ATTRUS ActionDock (L-474) — floating action bar held at the foot of a `Panel`:
 * the decisions (Approve, Request changes, Snooze…) and the ↑ ↓ pair that moves
 * between items. components/action-dock.css
 *
 * Placement: put it as the LAST child of the Panel body (or of any scrolling column).
 * It is sticky to the bottom of that scroller, takes the column width (panel width
 * minus the body padding) and keeps its own place in the flow, so the last item of the
 * body is never covered. Below 720px (where the Panel covers the screen) it turns into
 * a full-width bar fixed at the foot of the screen.
 *
 * One bar per footer: while a dock is mounted, `body[data-action-dock="open"]` is set,
 * and other footer bars (the agent bar, L-431) hide themselves on it — the case wins
 * while the panel is open.
 *
 * Shortcuts (`shortcuts`, default on): a key press runs the button inside the dock whose
 * `aria-keyshortcuts` matches it (set by `<Button shortcut="A">`), ↑ / ↓ run the nav.
 *   - the key follows the button: disabled / aria-disabled buttons do not fire;
 *   - nothing fires while focus is in an editable field (input, textarea, select,
 *     contenteditable) or inside a menu / listbox / grid;
 *   - nothing fires while a modal dialog or an anchored menu is open;
 *   - nothing fires with ⌘ / Ctrl / Alt held (those belong to the browser and the app).
 */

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
  /** Listen for the buttons' shortcuts and ↑ ↓. Default true. */
  shortcuts?: boolean;
  /** 'sticky' (default): held at the foot of the scrolling parent · 'static': in the flow. */
  position?: 'sticky' | 'static';
  /** Names the group. Default "Actions". */
  'aria-label'?: string;
}

const svg = { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

const EDITABLE = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"], [role="combobox"], [role="menu"], [role="menubar"], [role="listbox"], [role="grid"], [role="tree"], [role="slider"], [role="spinbutton"]';
const BLOCKING = '[role="dialog"][aria-modal="true"]:not([aria-hidden="true"]), [role="alertdialog"]:not([aria-hidden="true"]), dialog[open], body > .menu.is-anchored';

const keyOf = (e: KeyboardEvent) => (e.key.length === 1 ? e.key.toUpperCase() : e.key);
const isOff = (b: HTMLElement) => (b as HTMLButtonElement).disabled || b.getAttribute('aria-disabled') === 'true';

/** Whether a key press may run a dock shortcut (the rules above). Exported for pages that
    listen for their own shortcuts and want the same rules. */
export function shortcutAllowed(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return false;
  const t = e.target as Element | null;
  if (t && t.closest && t.closest(EDITABLE)) return false;
  if (typeof document !== 'undefined' && document.querySelector(BLOCKING)) return false;
  return true;
}

export const ActionDock: React.FC<ActionDockProps> = ({ children, nav, shortcuts = true, position = 'sticky', className, ...rest }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const navRef = React.useRef(nav);
  navRef.current = nav;

  // One bar per footer: other bars (agent, L-431) hide on body[data-action-dock].
  React.useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const b = document.body;
    const n = Number(b.getAttribute('data-action-dock-count') || 0) + 1;
    b.setAttribute('data-action-dock-count', String(n));
    b.setAttribute('data-action-dock', 'open');
    return () => {
      const m = Number(b.getAttribute('data-action-dock-count') || 1) - 1;
      if (m > 0) b.setAttribute('data-action-dock-count', String(m));
      else { b.removeAttribute('data-action-dock-count'); b.removeAttribute('data-action-dock'); }
    };
  }, []);

  React.useEffect(() => {
    if (!shortcuts) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (!shortcutAllowed(e) || !ref.current) return;
      const k = keyOf(e);
      const buttons = Array.from(ref.current.querySelectorAll<HTMLElement>('[aria-keyshortcuts]'));
      const hit = buttons.find((b) => (b.getAttribute('aria-keyshortcuts') || '').split(' ').some((s) => s === k));
      if (!hit) return;
      if (isOff(hit)) return;
      e.preventDefault();
      hit.click();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shortcuts]);

  const cls = ['action-dock', position === 'static' ? 'is-static' : '', className || ''].filter(Boolean).join(' ');
  return (
    <div ref={ref} role="group" aria-label={rest['aria-label'] || 'Actions'} className={cls} {...rest}>
      {nav ? (
        <div className="action-dock-nav">
          <Button variant="ghost" size="sm" iconOnly aria-label={nav.prevLabel || 'Previous'} aria-keyshortcuts="ArrowUp" disabled={nav.prevDisabled || !nav.onPrev} onClick={nav.onPrev}>
            <svg {...svg}><path d="m18 15-6-6-6 6" /></svg>
          </Button>
          <Button variant="ghost" size="sm" iconOnly aria-label={nav.nextLabel || 'Next'} aria-keyshortcuts="ArrowDown" disabled={nav.nextDisabled || !nav.onNext} onClick={nav.onNext}>
            <svg {...svg}><path d="m6 9 6 6 6-6" /></svg>
          </Button>
          {nav.position != null ? <span className="action-dock-position">{nav.position}</span> : null}
        </div>
      ) : null}
      <div className="action-dock-actions">{children}</div>
    </div>
  );
};

export default ActionDock;
