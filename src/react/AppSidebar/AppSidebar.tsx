import * as React from 'react';
import { DropdownMenu } from '../DropdownMenu/DropdownMenu';

/**
 * ATTRUS AppSidebar — typed wrapper over the canonical `.sb` system
 * (preview/components/sidebar.css). Single visual source shared with
 * the live app shell and the doc page. Sections, items with badge OR
 * count, collapsible groups, disabled rows, collapsed 60px icon rail.
 * (Named AppSidebar — "Shell"/"Sidebar" collide with legacy app files.)
 */

export interface SidebarChildItem {
  key: string;
  label: React.ReactNode;
  count?: number | string;
  /** 1 (default) or 2 — a third menu level, e.g. Onboarding › Funis › Funil Corporate (L-51).
      Level-2 items follow their level-1 parent in the list. */
  level?: 1 | 2;
}

export interface SidebarItem {
  key: string;
  label: React.ReactNode;
  /** 15px icon slot (.ic). */
  icon?: React.ReactNode;
  /** Status badge text (e.g. "NEW") — mutually exclusive with count. */
  badge?: string;
  badgeTone?: 'alert' | 'warning';
  /** Numeric trailing count. */
  count?: number | string;
  disabled?: boolean;
  /** Sub-items — renders a collapsible .sb-group. */
  children?: SidebarChildItem[];
}

export interface SidebarSection {
  /** Uppercase section label; omit for the first unlabelled block. */
  label?: React.ReactNode;
  items: SidebarItem[];
}

export interface AppSidebarProps {
  /** Row rhythm (L-149). 'compact' (default since 1.6.3): item 32 · sub-item 30 · level 2 28.
      'comfortable': the 1.6.2 rhythm (36 · 38 · 34). */
  density?: 'compact' | 'comfortable';
  /** Data-driven menu. Optional when `children` composes the body from the pieces. */
  sections?: SidebarSection[];
  /** Body composed from SidebarSection / SidebarItem / SidebarGroup / SidebarSubItem /
      SidebarPinned (L-50). Rendered after `sections` when both are given. */
  children?: React.ReactNode;
  /** Key of the active item/sub-item. */
  active?: string;
  onNav?: (key: string) => void;
  /** Full-height app rail (.sb-app) instead of card framing. */
  app?: boolean;
  /** 60px icon rail. */
  collapsed?: boolean;
  /** Renders the header collapse toggle. */
  onToggleCollapse?: () => void;
  /** Header brand slot (logo img). */
  logo?: React.ReactNode;
  /** Product name beside the brand, e.g. "ONE" (L-30). */
  productName?: React.ReactNode;
  /** Slot under the header for a context selector, e.g. a track Select (L-30). */
  context?: React.ReactNode;
  /** Footer slot (.sb-foot markup is the caller's). */
  foot?: React.ReactNode;
  /** Surface: `glass` (.is-glass) for a rail over an image or gradient — the
      same option as the topbar's. Default solid. */
  surface?: 'default' | 'glass';
  /** Phone drawer. When set (true/false), the rail renders as an off-canvas
      drawer over a scrim (.sb.is-drawer): focus moves in and is trapped, Esc
      and a scrim click close, focus returns to the element that opened it.
      Leave undefined for the docked rail. */
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  /** Accessible name of the drawer. Default "Navigation". */
  drawerLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

const PanelGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <line x1="9" y1="3" x2="9" y2="21" />
  </svg>
);
const ChevGlyph: React.FC = () => (
  <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);


const svgP = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
const PinGlyph = () => <svg {...svgP}><line x1="12" x2="12" y1="17" y2="22" /><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" /></svg>;
const GripGlyph = () => <svg {...svgP}><circle cx="9" cy="12" r="1" /><circle cx="9" cy="5" r="1" /><circle cx="9" cy="19" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="19" r="1" /></svg>;
const XGlyph = () => <svg {...svgP}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>;
const DotsGlyph = () => <svg {...svgP}><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></svg>;
const DownGlyph = () => <svg {...svgP}><path d="m6 9 6 6 6-6" /></svg>;
const cx = (...a: Array<string | false | undefined | null>) => a.filter(Boolean).join(' ');

/* ---------- Pieces (L-50…L-53) — AppSidebar is composed from these ---------- */

export interface SidebarItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  label: React.ReactNode;
  /** 15px icon (any Icon / Lucide instance). */
  icon?: React.ReactNode;
  /** Numeric trailing count. */
  count?: number | string;
  /** Status badge text (e.g. "NEW") — wins over count. */
  badge?: string;
  badgeTone?: 'alert' | 'warning';
  active?: boolean;
  disabled?: boolean;
  /** Shows a pin button on hover / focus (L-53). Needs onPin. */
  pinnable?: boolean;
  /** Already pinned: the pin stays visible and reads "Unpin". */
  pinned?: boolean;
  onPin?: () => void;
  /** Accessible names of the pin button. Default "Pin" / "Unpin". */
  pinLabel?: string;
  unpinLabel?: string;
  /** Extra trailing node (chevron of a group). */
  trailing?: React.ReactNode;
}
export const SidebarItem: React.FC<SidebarItemProps> = ({ label, icon, count, badge, badgeTone, active = false, disabled = false, pinnable = false, pinned = false, onPin, pinLabel = 'Pin', unpinLabel = 'Unpin', trailing, className, onClick, ...rest }) => (
  <div
    className={cx('sb-item', active && 'active', disabled && 'disabled', pinnable && 'is-pinnable', pinned && 'is-pinned', className)}
    role="button"
    tabIndex={disabled ? undefined : 0}
    aria-disabled={disabled || undefined}
    aria-current={active ? 'page' : undefined}
    onClick={disabled ? undefined : onClick}
    {...rest}
  >
    {icon != null ? <span className="ic">{icon}</span> : null}
    <span className="label">{label}</span>
    {badge ? <span className={cx('sb-badge', badgeTone)}>{badge}</span> : count != null ? <span className="sb-count">{count}</span> : null}
    {pinnable && onPin ? (
      <button type="button" className="sb-pin" aria-label={pinned ? unpinLabel : pinLabel} aria-pressed={pinned} onClick={(e) => { e.stopPropagation(); onPin(); }}><PinGlyph /></button>
    ) : null}
    {trailing}
  </div>
);

export interface SidebarGroupProps {
  label: React.ReactNode;
  icon?: React.ReactNode;
  /** Header count. By default shown only while the group is closed (the children carry their own). */
  count?: number | string;
  /** 'closed' (default): count only while closed · 'always': also when open. */
  countMode?: 'closed' | 'always';
  /** Controlled open state. Leave undefined with defaultExpanded for uncontrolled. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
  /** A child is the current page: the header reads active while closed. */
  active?: boolean;
  disabled?: boolean;
  /** SidebarSubItem elements. */
  children?: React.ReactNode;
  className?: string;
}
export const SidebarGroup: React.FC<SidebarGroupProps> = ({ label, icon, count, countMode = 'closed', expanded, defaultExpanded = false, onToggle, active = false, disabled = false, children, className }) => {
  const [own, setOwn] = React.useState(defaultExpanded);
  const open = expanded ?? own;
  return (
    <div className={cx('sb-group', className)} aria-expanded={open}>
      <SidebarItem
        label={label}
        icon={icon}
        count={count != null && (countMode === 'always' || !open) ? count : undefined}
        active={active && !open}
        disabled={disabled}
        aria-expanded={open}
        aria-current={undefined}
        onClick={() => { const n = !open; if (expanded === undefined) setOwn(n); onToggle && onToggle(n); }}
        trailing={<ChevGlyph />}
      />
      <div className="sb-children"><div className="sb-children-inner">{children}</div></div>
    </div>
  );
};

export interface SidebarSubItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  label: React.ReactNode;
  /** Right-aligned mono count. */
  count?: number | string;
  active?: boolean;
  /** 1 (default) or 2. Level 2 indents further and swaps the dot for a 1px vertical guide (L-51). */
  level?: 1 | 2;
}
export const SidebarSubItem: React.FC<SidebarSubItemProps> = ({ label, count, active = false, level = 1, className, ...rest }) => (
  <div className={cx('sb-subitem', level === 2 && 'is-l2', active && 'active', className)} role="button" tabIndex={0} aria-current={active ? 'page' : undefined} {...rest}>
    <span className="label">{label}</span>
    {count != null ? <span className="sb-count">{count}</span> : null}
  </div>
);

export interface SidebarSectionProps {
  /** Uppercase section label. */
  label: React.ReactNode;
  /** Custom trailing action (replaces the built-in ⋯ button). */
  action?: React.ReactNode;
  /** MenuItem / MenuSeparator elements: renders a ⋯ button that opens them in a DropdownMenu (L-53). */
  menu?: React.ReactNode;
  /** Accessible name of the ⋯ button. Default "Section options". */
  menuLabel?: string;
  /** Items of the section, rendered after the label. */
  children?: React.ReactNode;
  className?: string;
}
export const SidebarSection: React.FC<SidebarSectionProps> = ({ label, action, menu, menuLabel = 'Section options', children, className }) => {
  const [open, setOpen] = React.useState(false);
  const btn = React.useRef<HTMLButtonElement>(null);
  return (
    <React.Fragment>
      <div className={cx('sb-section', (action != null || menu != null) && 'has-action', className)}>
        <span className="sb-section-label">{label}</span>
        {action != null ? action : menu != null ? (
          <span className="sb-section-action">
            <button ref={btn} type="button" className="sb-section-btn" aria-label={menuLabel} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}><DotsGlyph /></button>
            <DropdownMenu open={open} anchor={btn.current} align="end" onClose={() => { setOpen(false); btn.current && btn.current.focus(); }} aria-label={menuLabel}>{menu}</DropdownMenu>
          </span>
        ) : null}
      </div>
      {children}
    </React.Fragment>
  );
};

export interface SidebarPinnedItem { key: string; label: React.ReactNode; icon?: React.ReactNode; count?: number | string; }
export interface SidebarPinnedProps {
  items: SidebarPinnedItem[];
  /** Block title. Default "Pinned". */
  label?: React.ReactNode;
  /** Edit mode: rows show a drag handle and ×; the link does not navigate. */
  editing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  /** Labels of the toggle. Default "Edit" / "Done". */
  editLabel?: string;
  doneLabel?: string;
  /** Called with the moved item's old and new index. Drag the handle, or focus it and press Alt+↑ / Alt+↓. */
  onReorder?: (from: number, to: number) => void;
  onUnpin?: (key: string) => void;
  /** Accessible names. Defaults "Unpin {label}" and "Reorder {label}" (when label is a string). */
  unpinLabel?: (item: SidebarPinnedItem) => string;
  reorderLabel?: (item: SidebarPinnedItem) => string;
  active?: string;
  onNav?: (key: string) => void;
  className?: string;
}
export const SidebarPinned: React.FC<SidebarPinnedProps> = ({ items, label = 'Pinned', editing = false, onEditingChange, editLabel = 'Edit', doneLabel = 'Done', onReorder, onUnpin, unpinLabel, reorderLabel, active, onNav, className }) => {
  const drag = React.useRef<number | null>(null);
  const [over, setOver] = React.useState<number | null>(null);
  const name = (it: SidebarPinnedItem) => (typeof it.label === 'string' ? it.label : it.key);
  return (
    <div className={cx('sb-pinned', editing && 'is-editing', className)}>
      <div className="sb-section has-action">
        <span className="sb-section-label">{label}</span>
        {onEditingChange ? <button type="button" className="sb-section-link" aria-pressed={editing} onClick={() => onEditingChange(!editing)}>{editing ? doneLabel : editLabel}</button> : null}
      </div>
      {items.map((it, i) => editing ? (
        <div
          key={it.key}
          className={cx('sb-item', 'is-edit-row', over === i && 'is-drop')}
          onDragOver={(e) => { if (drag.current != null) { e.preventDefault(); setOver(i); } }}
          onDragLeave={() => setOver((o) => (o === i ? null : o))}
          onDrop={(e) => { e.preventDefault(); const f = drag.current; drag.current = null; setOver(null); if (f != null && f !== i && onReorder) onReorder(f, i); }}
        >
          <button
            type="button" className="sb-grip" draggable={!!onReorder}
            aria-label={reorderLabel ? reorderLabel(it) : 'Reorder ' + name(it)}
            onDragStart={(e) => { drag.current = i; e.dataTransfer.effectAllowed = 'move'; }}
            onDragEnd={() => { drag.current = null; setOver(null); }}
            onKeyDown={(e) => {
              if (!onReorder || !e.altKey) return;
              if (e.key === 'ArrowUp' && i > 0) { e.preventDefault(); e.stopPropagation(); onReorder(i, i - 1); }
              if (e.key === 'ArrowDown' && i < items.length - 1) { e.preventDefault(); e.stopPropagation(); onReorder(i, i + 1); }
            }}
          ><GripGlyph /></button>
          {it.icon != null ? <span className="ic">{it.icon}</span> : null}
          <span className="label">{it.label}</span>
          {onUnpin ? <button type="button" className="sb-unpin" aria-label={unpinLabel ? unpinLabel(it) : 'Unpin ' + name(it)} onClick={() => onUnpin(it.key)}><XGlyph /></button> : null}
        </div>
      ) : (
        <SidebarItem key={it.key} label={it.label} icon={it.icon} count={it.count} active={it.key === active} onClick={() => onNav && onNav(it.key)} />
      ))}
    </div>
  );
};

export interface SidebarFootProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'role'> {
  /** Initials (string) or a custom avatar node. */
  avatar?: React.ReactNode;
  name: React.ReactNode;
  /** Role / job line. */
  role?: React.ReactNode;
  /** Company line (card variant). */
  company?: React.ReactNode;
  /** Enclosed card variant (.sb-foot-card). */
  card?: boolean;
  onLogout?: () => void;
  /** Accessible name of the logout button. Default "Log out". */
  logoutLabel?: string;
}
export const SidebarFoot: React.FC<SidebarFootProps> = ({ avatar, name, role, company, card = false, onLogout, logoutLabel = 'Log out', className, ...rest }) => (
  <div className={cx('sb-foot', card && 'sb-foot-card', className)} {...rest}>
    {avatar != null ? (typeof avatar === 'string' ? <span className="avatar" aria-hidden="true">{avatar}</span> : avatar) : null}
    <div className="meta">
      <div className="name">{name}</div>
      {role != null ? <div className="role">{role}</div> : null}
      {company != null ? <div className="co">{company}</div> : null}
    </div>
    {onLogout ? <button type="button" className="logout" aria-label={logoutLabel} onClick={onLogout}><svg {...svgP}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg></button> : null}
  </div>
);

export interface SidebarContextSelectProps {
  /** Current context as text, e.g. "Onboarding". */
  value: React.ReactNode;
  /** Small caption above the value. */
  caption?: React.ReactNode;
  /** Chips beside the value (Pill / TrackBadge elements). */
  chips?: React.ReactNode[];
  /** Panel content: e.g. a ButtonGroup / SegmentedControl and Checkboxes (L-52). */
  children?: React.ReactNode;
  /** Accessible name of the trigger. Default "Change context". */
  label?: string;
  /** Controlled open state; leave undefined for uncontrolled. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}
export const SidebarContextSelect: React.FC<SidebarContextSelectProps> = ({ value, caption, chips, children, label = 'Change context', open, onOpenChange, className }) => {
  const [own, setOwn] = React.useState(false);
  const isOpen = open ?? own;
  const set = (v: boolean) => { if (open === undefined) setOwn(v); onOpenChange && onOpenChange(v); };
  const wrap = React.useRef<HTMLDivElement>(null), trig = React.useRef<HTMLButtonElement>(null);
  const pid = React.useId();
  React.useEffect(() => {
    if (!isOpen) return;
    const down = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) set(false); };
    document.addEventListener('mousedown', down);
    const t = window.setTimeout(() => { const f = wrap.current && wrap.current.querySelector<HTMLElement>('.sb-ctx-panel button, .sb-ctx-panel input, .sb-ctx-panel [tabindex="0"]'); f && f.focus(); }, 30);
    return () => { document.removeEventListener('mousedown', down); window.clearTimeout(t); };
  }, [isOpen]);
  return (
    <div ref={wrap} className={cx('sb-ctx', isOpen && 'is-open', className)} onKeyDown={(e) => { if (e.key === 'Escape' && isOpen) { e.stopPropagation(); set(false); trig.current && trig.current.focus(); } }}>
      <button ref={trig} type="button" className="sb-ctx-trigger" aria-label={label} aria-expanded={isOpen} aria-controls={pid} onClick={() => set(!isOpen)}>
        <span className="sb-ctx-text">
          {caption != null ? <span className="sb-ctx-caption">{caption}</span> : null}
          <span className="sb-ctx-value">{value}</span>
        </span>
        {chips && chips.length ? <span className="sb-ctx-chips">{chips.map((c, i) => <React.Fragment key={i}>{c}</React.Fragment>)}</span> : null}
        <DownGlyph />
      </button>
      {isOpen ? <div className="sb-ctx-panel" id={pid} role="group" aria-label={label}>{children}</div> : null}
    </div>
  );
};

export const AppSidebar: React.FC<AppSidebarProps> = ({
  density = 'compact',
  sections = [],
  children,
  active,
  onNav,
  app = false,
  collapsed = false,
  onToggleCollapse,
  logo,
  productName,
  context,
  foot,
  surface = 'default',
  mobileOpen,
  onMobileClose,
  drawerLabel = 'Navigation',
  className,
  style,
}) => {
  const asDrawer = mobileOpen !== undefined;
  const asideRef = React.useRef<HTMLElement>(null);
  const openerRef = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    if (!asDrawer) return;
    if (mobileOpen) {
      openerRef.current = document.activeElement as HTMLElement;
      const t = window.setTimeout(() => {
        const el = asideRef.current;
        const first = el && (el.querySelector<HTMLElement>('.sb-item.active, .sb-subitem.active') || el.querySelector<HTMLElement>('.sb-item:not(.disabled), .sb-subitem, button, a'));
        first && first.focus();
      }, 30);
      return () => window.clearTimeout(t);
    }
    const back = openerRef.current;
    if (back && document.contains(back)) back.focus();
    openerRef.current = null;
  }, [asDrawer, mobileOpen]);
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>({});

  const toggleGroup = (key: string) =>
    setOpenGroups((g) => ({ ...g, [key]: !g[key] }));

  const renderItem = (item: SidebarItem) => {
    const isGroup = !!(item.children && item.children.length);
    if (!isGroup) return (
      <SidebarItem key={item.key} label={item.label} icon={item.icon} count={item.count} badge={item.badge} badgeTone={item.badgeTone} active={item.key === active} disabled={item.disabled} onClick={() => onNav && onNav(item.key)} />
    );
    const childActive = item.children!.some((c) => c.key === active);
    return (
      <SidebarGroup key={item.key} label={item.label} icon={item.icon} count={item.count} countMode="always" active={false} disabled={item.disabled} expanded={openGroups[item.key] ?? childActive} onToggle={() => toggleGroup(item.key)}>
        {item.children!.map((c) => <SidebarSubItem key={c.key} label={c.label} count={c.count} level={c.level} active={c.key === active} onClick={() => onNav && onNav(c.key)} />)}
      </SidebarGroup>
    );
  };

  const rail = (
    <aside
      ref={asideRef}
      className={['sb', density === 'comfortable' ? 'is-comfortable' : '', app ? 'sb-app' : '', collapsed ? 'collapsed' : '', surface === 'glass' ? 'is-glass' : '', asDrawer ? 'is-drawer' : '', asDrawer && mobileOpen ? 'is-open' : '', className || ''].filter(Boolean).join(' ')}
      style={style}
      {...(asDrawer ? { role: 'dialog', 'aria-modal': true, 'aria-label': drawerLabel, 'aria-hidden': !mobileOpen || undefined } : {})}
      onKeyDown={(e) => {
        if (asDrawer && mobileOpen) {
          if (e.key === 'Escape') { e.preventDefault(); onMobileClose && onMobileClose(); return; }
          if (e.key === 'Tab') {
            const f = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('.sb-item:not(.disabled), .sb-subitem, button, a[href], [tabindex="0"]')).filter((el) => el.offsetParent !== null);
            if (f.length) {
              const first = f[0], last = f[f.length - 1];
              if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
              else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
            return;
          }
        }
        // Rail keyboard nav (doc a11y contract): ↑/↓ move between items
        // (wrapping), Home/End jump; Enter/Space activate via role=button.
        const nav = e.currentTarget;
        const target = e.target as HTMLElement;
        if (e.key === 'Enter' || e.key === ' ') {
          if (target.matches('.sb-item, .sb-subitem')) { e.preventDefault(); target.click(); }
          return;
        }
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
        const rows = Array.from(nav.querySelectorAll<HTMLElement>('.sb-item:not(.disabled), .sb-subitem'))
          .filter((el) => el.offsetParent !== null); // skip collapsed-group children
        if (!rows.length) return;
        e.preventDefault();
        const idx = rows.indexOf(target);
        let next = 0;
        if (e.key === 'ArrowDown') next = idx === -1 ? 0 : (idx + 1) % rows.length;
        else if (e.key === 'ArrowUp') next = idx === -1 ? rows.length - 1 : (idx - 1 + rows.length) % rows.length;
        else if (e.key === 'End') next = rows.length - 1;
        rows[next].focus();
      }}
    >
      {(logo != null || onToggleCollapse) && (
        <div className="sb-head">
          {logo}
          {productName != null ? <span className="sb-product">{productName}</span> : null}
          {onToggleCollapse ? (
            <button type="button" className="toggle" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggleCollapse}>
              <PanelGlyph />
            </button>
          ) : null}
        </div>
      )}
      {context != null ? <div className="sb-context">{context}</div> : null}
      <div className="sb-body">
        {sections.map((s, i) => (
          <React.Fragment key={i}>
            {s.label != null ? <div className="sb-section">{s.label}</div> : null}
            {s.items.map(renderItem)}
          </React.Fragment>
        ))}
        {children}
      </div>
      {foot}
    </aside>
  );
  if (!asDrawer) return rail;
  return (
    <React.Fragment>
      <div className={['sb-scrim', mobileOpen ? 'is-open' : ''].filter(Boolean).join(' ')} aria-hidden="true" onClick={() => onMobileClose && onMobileClose()} />
      {rail}
    </React.Fragment>
  );
};

export default AppSidebar;
