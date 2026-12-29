import * as React from 'react';
import { AppSidebar } from '../AppSidebar/AppSidebar';
import { AppTopbar, TopbarControl } from '../AppTopbar/AppTopbar';
import { Button } from '../Button/Button';
import { Skeleton, SkeletonGroup } from '../Skeleton/Skeleton';
import { ZeroState } from '../ZeroState/ZeroState';
import type { AdminLayoutLabels, AdminLayoutProps } from './AdminLayout.d';

export type { AdminLayoutLabels, AdminLayoutProps } from './AdminLayout.d';

/**
 * ATTRUS AdminLayout — page shell over AppSidebar and AppTopbar
 * (preview/admin-layout.html). At 760px and below the menu is AppSidebar's
 * drawer, which traps focus, closes on Esc and scrim, and gives focus back.
 */

const PHONE = '(max-width: 760px)';

const LABELS: AdminLayoutLabels = {
  skip: 'Skip to content',
  nav: 'Main',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  loading: 'Loading',
  errorTitle: 'This page did not load',
  errorBody: 'Check your connection and try again.',
  retry: 'Try again',
};

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, 'aria-hidden': true };

function usePhone(): boolean {
  const [phone, setPhone] = React.useState(false);
  React.useEffect(() => {
    if (!window.matchMedia) return undefined;
    const query = window.matchMedia(PHONE);
    const sync = () => setPhone(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return phone;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ sidebar, topbar = {}, title, description, actions, status = 'ready', onRetry, labels, children }) => {
  const text = { ...LABELS, ...labels };
  const contentId = React.useId();
  const phone = usePhone();
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => { if (!phone) setOpen(false); }, [phone]);

  const { logo, onNav, onToggleCollapse, collapsed, drawerLabel, ...rail } = sidebar;
  const { lead, ...bar } = topbar;

  return (
    <div className="admin">
      <a className="admin-skip" href={'#' + contentId}>{text.skip}</a>
      <nav className="admin-rail" aria-label={text.nav}>
        <AppSidebar
          {...rail}
          app
          collapsed={!phone && collapsed}
          onToggleCollapse={phone ? undefined : onToggleCollapse}
          drawerLabel={drawerLabel || text.nav}
          mobileOpen={phone ? open : undefined}
          onMobileClose={() => setOpen(false)}
          onNav={(key) => { setOpen(false); if (onNav) onNav(key); }}
          logo={phone ? (
            <React.Fragment>
              {logo}
              <button type="button" className="toggle admin-close" aria-label={text.closeMenu} onClick={() => setOpen(false)}>
                <svg {...svg}><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </React.Fragment>
          ) : logo}
        />
      </nav>
      <div className="admin-body">
        <header className="admin-header">
          <AppTopbar
            {...bar}
            lead={(
              <React.Fragment>
                <TopbarControl
                  iconOnly
                  className="admin-menu-btn"
                  aria-label={text.openMenu}
                  aria-haspopup="dialog"
                  aria-expanded={open}
                  icon={<svg {...svg}><path d="M4 7h16M4 12h16M4 17h16" /></svg>}
                  // Safari does not focus a clicked button: focus it so the drawer can give focus back.
                  onClick={(e) => { e.currentTarget.focus(); setOpen(true); }}
                />
                {lead}
              </React.Fragment>
            )}
          />
        </header>
        <main className="admin-main" id={contentId} tabIndex={-1}>
          <div className="admin-page">
            <div className="admin-page-head">
              <div className="admin-page-titles">
                <h1 className="admin-page-title">{title}</h1>
                {description != null ? <p className="admin-page-desc">{description}</p> : null}
              </div>
              {status === 'ready' && actions != null ? <div className="admin-page-actions">{actions}</div> : null}
            </div>
            {status === 'loading' ? (
              <SkeletonGroup label={text.loading}><Skeleton lines={4} /></SkeletonGroup>
            ) : status === 'error' ? (
              <ZeroState
                warning
                role="alert"
                title={text.errorTitle}
                actions={onRetry ? <Button variant="secondary" onClick={onRetry}>{text.retry}</Button> : undefined}
              >
                {text.errorBody}
              </ZeroState>
            ) : children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
