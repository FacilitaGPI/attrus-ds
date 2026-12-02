import * as React from 'react';
import { createPortal } from 'react-dom';

/** ATTRUS DropdownMenu (L-34) — a generic menu (preview/components/menu.css).
    Positioned under its anchor; ↑/↓ move, Esc and an outside click close it and
    return focus to the trigger. Children are <MenuItem> and <MenuSeparator>. */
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

export const DropdownMenu: React.FC<DropdownMenuProps> = ({ open, onClose, children, className, style, anchor, align = 'start', ...rest }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState<React.CSSProperties | null>(null);
  React.useLayoutEffect(() => {
    if (!open || !anchor) { setPos(null); return undefined; }
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const h = ref.current ? ref.current.offsetHeight : 0;
      const below = window.innerHeight - r.bottom - 8;
      const up = h > 0 && below < h && r.top - 8 > below;
      const p: React.CSSProperties = { position: 'fixed', margin: 0, zIndex: 'var(--z-popover)' as any };
      if (up) p.bottom = window.innerHeight - r.top + 4; else p.top = r.bottom + 4;
      if (align === 'end') { p.right = window.innerWidth - r.right; p.left = 'auto'; } else { p.left = r.left; p.right = 'auto'; }
      setPos(p);
    };
    place();
    const raf = window.requestAnimationFrame(place);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => { window.cancelAnimationFrame(raf); window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place); };
  }, [open, anchor, align]);
  const opener = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    if (!open) return undefined;
    opener.current = document.activeElement as HTMLElement;
    const t = window.setTimeout(() => { const el = ref.current; const f = el && (el.querySelector<HTMLElement>('[aria-checked="true"]') || el.querySelector<HTMLElement>('.menu-item')); f && f.focus(); }, 20);
    const out = (e: MouseEvent) => { const n = e.target as Node; if (ref.current && ref.current.contains(n)) return; if (anchor && anchor.contains(n)) return; onClose(); };
    document.addEventListener('mousedown', out);
    return () => { window.clearTimeout(t); document.removeEventListener('mousedown', out); const b = opener.current; if (b && document.contains(b)) b.focus(); };
  }, [open, anchor]);
  if (!open) return null;
  const onKey = (e: React.KeyboardEvent) => {
    const it = Array.from(ref.current!.querySelectorAll<HTMLElement>('.menu-item:not([disabled])')); const i = it.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); it[(i + 1) % it.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); it[(i - 1 + it.length) % it.length].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
  };
  const el = <div ref={ref} className={['menu', anchor ? 'is-anchored' : '', className || ''].filter(Boolean).join(' ')} role="menu" aria-label={rest['aria-label']} style={anchor ? { ...(pos || { position: 'fixed', top: -9999, left: -9999 }), ...style } : style} onKeyDown={onKey}>{children}</div>;
  if (anchor && typeof document !== 'undefined') return createPortal(el, document.body);
  return el;
};

export interface MenuItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Right-aligned mono value (a count). */
  meta?: React.ReactNode;
  /** CSS colour of a 7px dot, e.g. "var(--color-team-compliance)". */
  dot?: string;
  icon?: React.ReactNode;
  danger?: boolean;
  /** The current choice — the item becomes a menuitemradio. */
  selected?: boolean;
}
export const MenuItem: React.FC<MenuItemProps> = ({ title, description, meta, dot, icon, danger, selected, className, ...rest }) => (
  <button type="button" className={['menu-item', danger ? 'is-danger' : '', description != null ? 'has-desc' : '', className || ''].filter(Boolean).join(' ')}
    role={selected !== undefined ? 'menuitemradio' : 'menuitem'} aria-checked={selected !== undefined ? selected : undefined} tabIndex={-1} {...rest}>
    {dot ? <span className="menu-item-dot" style={{ background: dot }} /> : icon ? <span className="menu-item-icon">{icon}</span> : <span />}
    <span><span className="menu-item-title">{title}</span>{description != null ? <span className="menu-item-desc">{description}</span> : null}</span>
    {meta != null ? <span className="menu-item-meta">{meta}</span> : <span />}
  </button>
);
export const MenuSeparator: React.FC = () => <div className="menu-sep" role="separator" />;
export default DropdownMenu;
