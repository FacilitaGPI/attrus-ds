import * as React from 'react';

/**
 * ATTRUS AppTopbar — typed wrapper over the canonical `.topbar` system
 * (preview/components/topbar.css). The app's top edge: primary action,
 * global search, and a right-aligned cluster of 36px controls
 * (--tb-control-h drives every item). Includes the live indicator,
 * notification bell and the account menu (identity + dropdown).
 * (Named AppTopbar — "Shell"/"TopBar" collide with legacy app files.)
 */

export interface AppTopbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Start of the bar, before the primary action: a <TopbarLead> breadcrumb (L-31). */
  lead?: React.ReactNode;
  /** Left CTA slot — the canonical Button (primary). */
  primary?: React.ReactNode;
  /** Search slot — the canonical SearchPill (grows to fill). */
  search?: React.ReactNode;
  /** Right-aligned cluster (.tb-spacer): TopbarControl/Live/Bell/Account. */
  children?: React.ReactNode;
  /** Phone layout at any width (L-121): 20px sides, search as an icon, live and language out of
      the bar (language moves into the TopbarAccount menu), account as the avatar only. Applied
      automatically below 720px. */
  compact?: boolean;
}

export const AppTopbar: React.FC<AppTopbarProps> = ({ lead, primary, search, compact = false, children, className, ...rest }) => (
  <div className={['topbar', compact ? 'is-compact' : '', className || ''].filter(Boolean).join(' ')} {...rest}>
    {lead}
    {primary}
    {search}
    <div className="tb-spacer">{children}</div>
  </div>
);


/** Breadcrumb at the start of the bar (L-31): icon + page, or a trail. */
export interface TopbarCrumb {
  label: React.ReactNode;
  /** Link of a parent level. The last item is the current page: never a link. */
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}
export interface TopbarLeadProps extends React.HTMLAttributes<HTMLElement> {
  icon?: React.ReactNode;
  /** Multi-level trail (L-57), e.g. Onboarding / Funis / Corporate. The last item is the
      current page (aria-current="page", no link); "/" separates levels. Under 720px only the
      last level shows, with a back link to the previous one. Without items, children is the page.
      For a page trail prefer <BackNavBar> under the top bar (1.6.0). */
  items?: TopbarCrumb[];
  /** Accessible name of the trail. Default "Breadcrumb". */
  label?: string;
  /** Accessible name of the phone back link. Default "Back to " + the previous label (when it is a string). */
  backLabel?: string;
}
const CHEV_LEFT = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>;
export const TopbarLead: React.FC<TopbarLeadProps> = ({ icon, items, label = 'Breadcrumb', backLabel, className, children, ...rest }) => {
  if (!items || !items.length) return <span className={['tb-lead', className || ''].filter(Boolean).join(' ')} {...rest}>{icon}<b>{children}</b></span>;
  const last = items.length - 1, prev = last > 0 ? items[last - 1] : null;
  return (
    <nav className={['tb-lead', 'tb-crumbs', className || ''].filter(Boolean).join(' ')} aria-label={label} {...rest}>
      {icon}
      {prev && prev.href ? <a className="tb-crumbs-back" href={prev.href} onClick={prev.onClick} aria-label={backLabel || (typeof prev.label === 'string' ? 'Back to ' + prev.label : 'Back')}>{CHEV_LEFT}</a> : null}
      <ol>
        {items.map((it, i) => (
          <li key={i} className={i === last ? 'is-current' : undefined}>
            {i === last ? <b aria-current="page">{it.label}</b> : it.href ? <a href={it.href} onClick={it.onClick}>{it.label}</a> : <span>{it.label}</span>}
            {i < last ? <span className="tb-crumbs-sep" aria-hidden="true">/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
};
/** Language control (L-31): globe + language code. `label` is the accessible name, e.g. "Language: Português". */
export interface TopbarLanguageProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { code: string; label: string; }
export const TopbarLanguage: React.FC<TopbarLanguageProps> = ({ code, label, className, ...rest }) => (
  <button type="button" className={['tb-lang', className || ''].filter(Boolean).join(' ')} aria-label={label} {...rest}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20M12 2a15.3 15.3 0 0 0 0 20" /></svg>{code}
  </button>
);

/* ---------- Generic 36px control ---------- */

/** Collapse rule for an item in a crowded bar: 3 hides below 1180px, 2 below
    760px, 1 only in the compact phone bar. No priority = never hides (search,
    account). Rendered as data-tb-priority. */
export type TopbarPriority = 1 | 2 | 3;

export interface TopbarControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Collapse rule — see TopbarPriority. */
  priority?: TopbarPriority;
  /** Leading slot (icon, flag…). */
  icon?: React.ReactNode;
  /** Square icon-only control (.tb-control.icon). */
  iconOnly?: boolean;
  /** Trailing disclosure chevron. */
  chev?: boolean;
  /** Counter badge on the top-right corner (L-174), same chip as Button `count`. Name the control
      in full with `aria-label` when it is `iconOnly` (e.g. "Request, 3 items"). */
  count?: number | string;
}

const ChevDown: React.FC = () => (
  <span className="chev" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  </span>
);

export const TopbarControl: React.FC<TopbarControlProps> = ({ icon, iconOnly = false, chev = false, count, priority, className, children, ...rest }) => (
  <button
    type="button"
    data-tb-priority={priority}
    className={['tb-control', iconOnly ? 'icon' : '', count != null ? 'has-count' : '', className || ''].filter(Boolean).join(' ')}
    {...rest}
  >
    {icon}
    {children}
    {chev ? <ChevDown /> : null}
    {count != null ? <span className="btn-count">{count}</span> : null}
  </button>
);

/* ---------- Live session indicator (non-interactive) ---------- */

export interface TopbarLiveProps {
  label?: React.ReactNode;
  /** Collapse rule — see TopbarPriority. */
  priority?: TopbarPriority;
  /** Elapsed mono clock (e.g. "0:19"). */
  clock?: React.ReactNode;
}

export const TopbarLive: React.FC<TopbarLiveProps> = ({ label = 'Live', clock, priority }) => (
  <div className="tb-control tb-live" data-tb-priority={priority}>
    <span className="dot" />
    <span className="lbl">{label}</span>
    {clock != null ? <span className="tb-clock">{clock}</span> : null}
  </div>
);

/* ---------- Notification bell ---------- */

export interface TopbarBellProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Unread red dot. */
  badge?: boolean;
  /** Collapse rule — see TopbarPriority. */
  priority?: TopbarPriority;
}

export const TopbarBell: React.FC<TopbarBellProps> = ({ badge = false, priority, className, ...rest }) => (
  <button
    type="button"
    data-tb-priority={priority}
    className={['tb-control', 'icon', 'tb-bell', className || ''].filter(Boolean).join(' ')}
    aria-label="Notifications"
    {...rest}
  >
    <span className="badge-anchor">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 14, height: 14 }}>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {badge ? <span className="badge" /> : null}
    </span>
  </button>
);

/* ---------- Account menu (identity + dropdown) ---------- */

export interface TopbarAccountItem {
  key: string;
  /** Omit only for a separator-only entry ({ key, sep: true }). */
  label?: React.ReactNode;
  icon?: React.ReactNode;
  danger?: boolean;
  /** A hairline BEFORE this item — put it on the first item of a group, e.g.
      { key: 'logout', label: 'Log out', sep: true }. An entry with sep and no
      label renders only the hairline (no empty menu row). */
  sep?: boolean;
}

export interface TopbarAccountProps {
  initials: string;
  name: React.ReactNode;
  company: React.ReactNode;
  /** Second line in the dropdown head (e.g. "Acme Corp · Admin"). */
  detail?: React.ReactNode;
  items?: TopbarAccountItem[];
  onSelect?: (key: string) => void;
  /** Avatar + chevron only — name and company move to the dropdown head
      (.tb-account.is-compact). Applied automatically below 760px; pass it to
      force the compact form at any width. The name stays as aria-label. */
  compact?: boolean;
  /** Language switch for phones (L-121): below 720px (or inside AppTopbar compact) it is the
      first item of this menu, with the code on the right, because TopbarLanguage leaves the bar
      there. Hidden on wider bars, where TopbarLanguage is visible. */
  language?: { code: React.ReactNode; label?: React.ReactNode; onClick?: () => void };
}

export const TopbarAccount: React.FC<TopbarAccountProps> = ({
  initials,
  name,
  company,
  detail,
  items = [],
  onSelect,
  compact = false,
  language,
}) => {
  const [open, setOpen] = React.useState(false);
  const wrapRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="tb-account-wrap" ref={wrapRef}>
      <button
        type="button"
        className={['tb-account', open ? 'is-open' : '', compact ? 'is-compact' : ''].filter(Boolean).join(' ')}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={typeof name === 'string' ? 'Account menu — ' + name : 'Account menu'}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="tb-avatar">{initials}</span>
        <span className="tb-account-id">
          <span className="nm">{name}</span>
          <span className="co">{company}</span>
        </span>
        <ChevDown />
      </button>
      {open ? (
        <div className="menu tb-account-menu" role="menu">
          <div className="tb-account-menu-head">
            <span className="tb-avatar lg">{initials}</span>
            <div className="tb-account-menu-id">
              <span className="nm">{name}</span>
              <span className="co">{detail != null ? detail : company}</span>
            </div>
          </div>
          <div className="menu-sep" />
          {language ? (
            <React.Fragment>
              <button type="button" className="menu-item tb-account-lang" role="menuitem" onClick={() => { setOpen(false); if (language.onClick) language.onClick(); }}>
                <span className="menu-item-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg></span>
                <span className="menu-item-title">{language.label != null ? language.label : 'Language'}</span>
                <span className="menu-item-meta">{language.code}</span>
              </button>
              <div className="menu-sep tb-account-lang-sep" role="separator" />
            </React.Fragment>
          ) : null}
          {items.map((it) => (
            <React.Fragment key={it.key}>
              {it.sep ? <div className="menu-sep" role="separator" /> : null}
              {it.sep && it.label == null ? null : <button
                type="button"
                className={['menu-item', it.danger ? 'is-danger' : ''].filter(Boolean).join(' ')}
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  if (onSelect) onSelect(it.key);
                }}
              >
                {it.icon ? <span className="menu-item-icon">{it.icon}</span> : <span />}
                <span className="menu-item-title">{it.label}</span>
                <span />
              </button>}
            </React.Fragment>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default AppTopbar;
