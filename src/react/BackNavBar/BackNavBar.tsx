import * as React from 'react';

/** ATTRUS Breadcrumb + BackNavBar (L-57, 1.6.0) — the page-level trail of the Portal V3:
    a 48px bar under the top bar with a "Back" button, the trail (chevrons between levels)
    and a subtle rule below. The last level is the current page: aria-current, never a link.
    At ≤ 560px (container) the button becomes the arrow alone and the trail shows
    "…" + parent + current. preview/components/back-nav.css. */
export interface BreadcrumbItem {
  label: React.ReactNode;
  /** Link of a parent level. */
  href?: string;
  /** Click handler of a parent level (router navigation). */
  onSelect?: () => void;
}
export interface BreadcrumbProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** All levels; the last one is the current page. */
  items: BreadcrumbItem[];
  /** Accessible name of the nav. Default "Breadcrumb". */
  label?: string;
  /** Two lines for narrow pages (L-109): the parent levels small on one line (the farthest
      become "…" when they do not fit), the current page below in bold, wrapping instead of
      being cut. Chosen by the page; it does not switch with the width. */
  compact?: boolean;
}
export interface BackNavBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The current page (last level, no link). */
  current: React.ReactNode;
  /** Parent levels, from the root to the direct parent. */
  trail?: BreadcrumbItem[];
  /** Back action. When omitted, the button follows the direct parent (href / onSelect). */
  onBack?: () => void;
  /** Text of the back button. Default "Back". */
  backLabel?: string;
  /** Accessible name of the button (read in full on phones, where only the arrow shows).
      Default backLabel + ": " + parent label, e.g. "Voltar: Funis". Pass a full phrase in the
      product's language when you want one ("Voltar para Funis"). */
  backAriaLabel?: string;
  /** Accessible name of the trail. Default "Breadcrumb". */
  label?: string;
  /** Optional nodes on the right (page actions). */
  actions?: React.ReactNode;
}

const ic = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
const Chev = () => <svg className="crumbs-sep" {...ic}><path d="m9 18 6-6-6-6" /></svg>;
const Arrow = () => <svg {...ic}><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>;
const cx = (...a: Array<string | false | undefined | null>) => a.filter(Boolean).join(' ');

function Level({ it }: { it: BreadcrumbItem }) {
  if (it.href) return <a href={it.href} onClick={it.onSelect ? (e) => { e.preventDefault(); it.onSelect!(); } : undefined}>{it.label}</a>;
  if (it.onSelect) return <button type="button" onClick={it.onSelect}>{it.label}</button>;
  return <span>{it.label}</span>;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, label = 'Breadcrumb', compact = false, className, ...rest }) => {
  const last = items.length - 1;
  return (
    <nav className={cx('crumbs', compact && 'is-compact', compact && last > 1 && 'has-far', className)} aria-label={label} {...rest}>
      <ol>
        {items.map((it, i) => (
          <li key={i} className={cx(i === last && 'is-current', i === last - 1 && 'is-parent', i < last - 1 && 'is-far')}>
            {i === last ? <b aria-current="page">{it.label}</b> : <Level it={it} />}
            {i < last ? <Chev /> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export const BackNavBar: React.FC<BackNavBarProps> = ({ current, trail = [], onBack, backLabel = 'Back', backAriaLabel, label, actions, className, ...rest }) => {
  const parent = trail.length ? trail[trail.length - 1] : null;
  const back = onBack || (parent && parent.onSelect) || null;
  const aria = backAriaLabel || (parent && typeof parent.label === 'string' ? backLabel + ': ' + parent.label : backLabel);
  const btn = (
    <React.Fragment><Arrow /><span className="back-nav-text">{backLabel}</span></React.Fragment>
  );
  return (
    <div className={cx('back-nav', trail.length > 1 && 'has-far', className)} {...rest}>
      {back ? <button type="button" className="back-nav-btn" onClick={back} aria-label={aria}>{btn}</button>
        : parent && parent.href ? <a className="back-nav-btn" href={parent.href} aria-label={aria}>{btn}</a> : null}
      <Breadcrumb items={[...trail, { label: current }]} label={label} />
      {actions != null ? <div className="back-nav-actions">{actions}</div> : null}
    </div>
  );
};

export default BackNavBar;
