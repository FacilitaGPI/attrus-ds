import * as React from 'react';
import { DropdownMenu } from '../DropdownMenu/DropdownMenu';

/** ATTRUS Panel (L-147) — side panel for queue screens: not modal, no scrim. It opens at
    the right under the top bar and the page recedes (push), so the list stays visible and
    another row can be opened with one click. Same header / body / footer pieces as the
    Drawer. Focus moves to the panel on open and on content change; Tab can leave it.
    Esc closes (unless a menu inside is open). Below 720px it covers the screen.
    preview/components/panel.css */
export type PanelSize = 'sm' | 'md' | 'lg';
export interface PanelProps {
  open: boolean;
  onClose?: () => void;
  /** Width: sm 360 · md 440 (default) · lg 560 — the Drawer's scale. */
  size?: PanelSize;
  /** Mono caps line above the title (type · context). */
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  /** Caption line under the title. */
  subtitle?: React.ReactNode;
  /** Status Pills under the subtitle. */
  pills?: React.ReactNode;
  /** Header link-button to the related page (e.g. "Abrir caso"), left of the ×. */
  headerAction?: React.ReactNode;
  /** Right side of the footer: the main action. */
  footer?: React.ReactNode;
  /** Left side of the footer: the secondary action. */
  footerStart?: React.ReactNode;
  /** MenuItem elements for the footer ⋯ ("More actions"), between the secondary and main actions. Omit to hide the ⋯. */
  moreMenu?: React.ReactNode;
  /** Accessible names. Defaults "More actions" and "Close". */
  moreLabel?: string;
  closeLabel?: string;
  /** Accessible name of the panel. Default: the title, when it is a string. */
  'aria-label'?: string;
  /** Push the page instead of floating over it (default true): sets body[data-panel="open"]
      and --app-panel-w, and any [data-panel-push] container recedes by the panel width (margin-right, so its own
      padding stays). */
  push?: boolean;
  /** Top edge: the end of the top bar. Default 60px (AppTopbar). */
  top?: number | string;
  /** Change it when the content switches (another task): focus returns to the panel, no animation. */
  contentKey?: string;
  children?: React.ReactNode;
  className?: string;
}

const W: Record<PanelSize, number> = { sm: 360, md: 440, lg: 560 };
const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const Panel: React.FC<PanelProps> = ({ open, onClose, size = 'md', eyebrow, title, subtitle, pills, headerAction, footer, footerStart, moreMenu, moreLabel = 'More actions', closeLabel = 'Close', push = true, top = 60, contentKey, children, className, ...rest }) => {
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  const [menu, setMenu] = React.useState(false);
  const ref = React.useRef<HTMLElement>(null);
  const moreBtn = React.useRef<HTMLButtonElement>(null);

  // Mount → flush → .is-open (the slide plays); close → drop .is-open, unmount after 200ms.
  React.useEffect(() => {
    if (open) { setMounted(true); return undefined; }
    setShown(false);
    const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => setMounted(false), reduce ? 0 : 200);
    return () => window.clearTimeout(t);
  }, [open]);
  React.useEffect(() => {
    if (!open || !mounted || shown) return;
    void (ref.current && ref.current.offsetHeight);
    setShown(true);
  }, [open, mounted, shown]);

  // Push: the page recedes while the panel is open (body[data-panel] + --app-panel-w).
  React.useEffect(() => {
    if (!push || typeof document === 'undefined') return undefined;
    const b = document.body;
    if (shown) { b.setAttribute('data-panel', 'open'); b.style.setProperty('--app-panel-w', W[size] + 'px'); }
    else b.removeAttribute('data-panel');
    return () => { b.removeAttribute('data-panel'); };
  }, [shown, push, size]);

  // Focus the panel on open and whenever the content switches.
  React.useEffect(() => { if (shown && ref.current) ref.current.focus(); }, [shown, contentKey]);

  React.useEffect(() => {
    if (!open || !onClose) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (ref.current && ref.current.querySelector('.menu')) return;
      if (document.querySelector('body > .menu.is-anchored')) return;
      onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!mounted) return null;
  const label = rest['aria-label'] || (typeof title === 'string' ? title : undefined);
  const hasHead = eyebrow != null || title != null || subtitle != null || pills != null || headerAction != null || !!onClose;
  return (
    <aside
      ref={ref}
      className={['panel', 'panel-' + size, shown ? 'is-open' : '', push ? 'is-push' : 'is-float', className || ''].filter(Boolean).join(' ')}
      role="complementary"
      aria-label={label}
      tabIndex={-1}
      style={{ ['--panel-top' as any]: typeof top === 'number' ? top + 'px' : top }}
    >
      {hasHead ? (
        <div className="drawer-header panel-header">
          <div className="panel-header-row">
            {eyebrow != null ? <span className="panel-eyebrow">{eyebrow}</span> : <span className="panel-eyebrow" />}
            {headerAction}
            {onClose ? <button type="button" className="drawer-close" aria-label={closeLabel} onClick={onClose}><svg {...svg}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button> : null}
          </div>
          {title != null ? <h4 className="drawer-title panel-title">{title}</h4> : null}
          {subtitle != null ? <div className="panel-subtitle">{subtitle}</div> : null}
          {pills != null ? <div className="panel-pills">{pills}</div> : null}
        </div>
      ) : null}
      <div className="drawer-body panel-body">{children}</div>
      {footer != null || footerStart != null || moreMenu != null ? (
        <div className="drawer-footer panel-footer">
          {footerStart}
          {moreMenu != null ? (
            <React.Fragment>
              <button ref={moreBtn} type="button" className="btn btn-ghost btn-icon panel-more" aria-label={moreLabel} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
                <svg {...svg}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></svg>
              </button>
              <DropdownMenu open={menu} anchor={moreBtn.current} onClose={() => { setMenu(false); moreBtn.current && moreBtn.current.focus(); }} aria-label={moreLabel}>{moreMenu}</DropdownMenu>
            </React.Fragment>
          ) : null}
          <span className="panel-footer-spacer" />
          {footer}
        </div>
      ) : null}
    </aside>
  );
};
export default Panel;
