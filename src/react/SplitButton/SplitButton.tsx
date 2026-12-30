import * as React from 'react';
import { DropdownMenu } from '../DropdownMenu/DropdownMenu';

/** ATTRUS SplitButton (L-451) — a main action and a menu of related actions, joined
    in one control ("New transaction" + ▾). Two real buttons in a `.btn-group`, so the
    seam between them is the group's divider; the menu is the DropdownMenu, anchored
    to the toggle (portal, flips up, follows scroll — L-132 / L-426).
    ↓ or ↑ on the toggle opens the menu; choosing an item closes it. */
export type SplitButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';

export interface SplitButtonProps {
  /** Label of the main action. */
  children: React.ReactNode;
  /** The main action. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** The menu: <MenuItem> and <MenuSeparator>. */
  menu: React.ReactNode;
  /** Default 'primary'. */
  variant?: SplitButtonVariant;
  /** Control height: xs=24, sm=32, md=40 (default), lg=48. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Leading icon of the main action. */
  icon?: React.ReactNode;
  /** Disables both halves. */
  disabled?: boolean;
  /** Spinner on the main action; the menu stays available. */
  loading?: boolean;
  /** Accessible name of the toggle. Default 'More options'. */
  toggleLabel?: string;
  /** Accessible name of the menu. Default: toggleLabel. */
  menuLabel?: string;
  /** Edge of the control the menu lines up with. Default 'end'. */
  align?: 'start' | 'end';
  /** Names the group for assistive tech. */
  'aria-label'?: string;
  className?: string;
  type?: 'button' | 'submit';
}

const Chevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
);

export const SplitButton: React.FC<SplitButtonProps> = ({
  children, onClick, menu, variant = 'primary', size = 'md', icon, disabled = false, loading = false,
  toggleLabel = 'More options', menuLabel, align = 'end', className, type = 'button', ...rest
}) => {
  const [open, setOpen] = React.useState(false);
  const groupRef = React.useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);
  React.useEffect(() => { setAnchor(groupRef.current); }, []);
  React.useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
  const btn = (extra: string) => ['btn', `btn-${variant}`, size !== 'md' ? `btn-${size}` : '', extra].filter(Boolean).join(' ');
  // A click on a menu item bubbles here through the portal (React tree): it closes the menu.
  const onMenuClick = (e: React.MouseEvent) => {
    const item = (e.target as HTMLElement).closest('.menu-item');
    if (item && !(item as HTMLButtonElement).disabled) setOpen(false);
  };
  return (
    <div ref={groupRef} role="group" aria-label={rest['aria-label']} onClick={onMenuClick}
      className={['btn-group', 'split-button', open ? 'is-open' : '', className || ''].filter(Boolean).join(' ')}>
      <button type={type} className={btn(['split-button-main', loading ? 'is-loading' : ''].filter(Boolean).join(' '))}
        disabled={disabled || loading} aria-busy={loading || undefined} onClick={(e) => { setOpen(false); if (onClick) onClick(e); }}>
        {icon}
        {children}
      </button>
      <button type="button" className={btn('btn-icon split-button-toggle')} disabled={disabled}
        aria-label={toggleLabel} aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); } }}>
        <Chevron />
      </button>
      <DropdownMenu open={open} onClose={() => setOpen(false)} anchor={anchor} align={align} aria-label={menuLabel || toggleLabel}>
        {menu}
      </DropdownMenu>
    </div>
  );
};

export default SplitButton;
