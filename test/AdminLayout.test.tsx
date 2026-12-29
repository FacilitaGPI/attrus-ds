/**
 * AdminLayout contract: landmarks and skip link, expanded / collapsed / drawer,
 * loading and error states, focus back to the menu button, and the CSS rules the
 * plain-HTML consumer depends on.
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { AdminLayout } from '../src/react/AdminLayout/AdminLayout';
import type { AdminLayoutProps } from '../src/react/AdminLayout/AdminLayout.d';

let listeners: Array<() => void> = [];
let narrow = false;
function viewport(phone: boolean) {
  narrow = phone;
  act(() => listeners.forEach((l) => l()));
}

beforeEach(() => {
  jest.useFakeTimers();
  listeners = [];
  narrow = false;
  window.matchMedia = ((query: string) => ({
    get matches() { return query === '(max-width: 760px)' && narrow; },
    addEventListener: (_: string, l: () => void) => { listeners.push(l); },
    removeEventListener: (_: string, l: () => void) => { listeners = listeners.filter((x) => x !== l); },
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => jest.useRealTimers());

const sections = [{ items: [{ key: 'home', label: 'Overview' }, { key: 'records', label: 'Records' }] }];

function layout(props: Partial<AdminLayoutProps> = {}) {
  return (
    <AdminLayout sidebar={{ sections, active: 'home' }} title="Overview" actions={<button>New record</button>} {...props}>
      <p>Page content</p>
    </AdminLayout>
  );
}

const menuButton = () => screen.getByRole('button', { name: 'Open menu' });
const tick = () => act(() => { jest.advanceTimersByTime(100); });
function openDrawer() {
  fireEvent.click(menuButton());
  tick();
  return screen.getByRole('dialog', { name: 'Main' });
}

describe('AdminLayout landmarks', () => {
  it('has nav, header and main, and a first focusable skip link that targets main', () => {
    const { container } = render(layout());
    const main = screen.getByRole('main');
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(main.getAttribute('tabindex')).toBe('-1');
    const first = container.querySelector('a, button, [tabindex]')!;
    expect(first.textContent).toBe('Skip to content');
    expect(document.getElementById(first.getAttribute('href')!.slice(1))).toBe(main);
  });

  it('gives each instance its own content id', () => {
    render(<>{layout()}{layout()}</>);
    const [a, b] = screen.getAllByRole('main');
    expect(a.id).not.toBe(b.id);
  });

  it('puts the title in the h1 with description and actions, and keeps the caller lead', () => {
    render(layout({ description: 'All of it', topbar: { lead: <span>Trail</span> } }));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Overview');
    expect(screen.getByText('All of it')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'New record' })).toBeTruthy();
    expect(within(screen.getByRole('banner')).getByText('Trail')).toBeTruthy();
  });

  it('renders no empty description or actions box', () => {
    const { container } = render(layout({ actions: undefined }));
    expect(container.querySelector('.admin-page-desc, .admin-page-actions')).toBeNull();
  });
});

describe('AdminLayout menu', () => {
  it('passes collapsed and the toggle to the rail on a wide screen', () => {
    const onToggleCollapse = jest.fn();
    const { container } = render(layout({ sidebar: { sections, collapsed: true, onToggleCollapse } }));
    expect(container.querySelector('.sb')!.classList.contains('collapsed')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(onToggleCollapse).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens a full drawer on phones, even when the rail is collapsed', () => {
    narrow = true;
    const { container } = render(layout({ sidebar: { sections, collapsed: true, onToggleCollapse: () => {} } }));
    expect(menuButton().getAttribute('aria-expanded')).toBe('false');
    const drawer = openDrawer();
    expect(drawer.classList.contains('is-open')).toBe(true);
    expect(drawer.classList.contains('collapsed')).toBe(false);
    expect(container.querySelector('.admin-collapse, [aria-label$="sidebar"]')).toBeNull();
    expect(menuButton().getAttribute('aria-expanded')).toBe('true');
    expect(drawer.contains(document.activeElement)).toBe(true);
  });

  const closers: Array<[string, () => void]> = [
    ['Escape', () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' })],
    ['the scrim', () => fireEvent.click(document.querySelector('.sb-scrim')!)],
    ['the close button', () => fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))],
    ['choosing an item', () => fireEvent.click(screen.getByText('Records'))],
  ];
  it.each(closers)('closes by %s and gives focus back to the menu button, every time', (_, close) => {
    narrow = true;
    render(layout());
    for (let i = 0; i < 2; i++) {
      openDrawer();
      close();
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(document.activeElement).toBe(menuButton());
    }
  });

  it('still reports the chosen item to the caller', () => {
    narrow = true;
    const onNav = jest.fn();
    render(layout({ sidebar: { sections, onNav } }));
    openDrawer();
    fireEvent.click(screen.getByText('Records'));
    expect(onNav).toHaveBeenCalledWith('records');
  });

  it('does not come back open after the window grows and shrinks again', () => {
    narrow = true;
    render(layout());
    openDrawer();
    viewport(false);
    expect(screen.queryByRole('dialog')).toBeNull();
    viewport(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('works without matchMedia', () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    render(layout());
    expect(screen.getByRole('main')).toBeTruthy();
  });
});

describe('AdminLayout states', () => {
  it('loading announces itself and hides content and actions', () => {
    render(layout({ status: 'loading' }));
    expect(screen.getByRole('status').getAttribute('aria-busy')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe('Loading');
    expect(screen.queryByText('Page content')).toBeNull();
    expect(screen.queryByRole('button', { name: 'New record' })).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
  });

  it('error alerts and retries', () => {
    const onRetry = jest.fn();
    render(layout({ status: 'error', onRetry }));
    expect(screen.getByRole('alert').textContent).toContain('This page did not load');
    expect(screen.queryByText('Page content')).toBeNull();
    expect(screen.queryByRole('button', { name: 'New record' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('error without onRetry has no dead button', () => {
    render(layout({ status: 'error' }));
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
  });

  it('labels translate every text and keep the other defaults', () => {
    render(layout({ status: 'error', onRetry: () => {}, labels: { skip: 'Pular', nav: 'Principal', retry: 'Tentar de novo' } }));
    expect(screen.getByText('Pular')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
    expect(menuButton()).toBeTruthy();
  });
});

describe('admin-layout.css', () => {
  const read = (f: string) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const css = read('src/components/admin-layout.css');
  const phone = css.slice(css.indexOf('@media (max-width: 760px)'));

  it('hides the closed popover drawer on phones (.sb would otherwise show it)', () => {
    expect(phone).toContain('.admin .admin-nav.sb:not(:popover-open) { display: none; }');
  });

  it('keeps collapsed labels as accessible names', () => {
    const rule = css.match(/\.admin \.sb\.collapsed \.sb-item \.label \{([^}]*)\}/)![1];
    expect(rule).toContain('clip-path');
    expect(rule).not.toContain('display: none');
  });

  it('has 44px targets and the menu button on phones, and honours reduced motion', () => {
    expect(phone).toContain('--tb-control-h: 44px');
    expect(phone).toContain('.admin .sb-item, .admin .sb-subitem { min-height: 44px; }');
    expect(phone).toContain('.admin .admin-menu-btn { display: inline-flex; }');
    expect(css).toContain('prefers-reduced-motion: reduce');
  });

  it('takes the taps on the dimmed page with the scrim button, on phones only', () => {
    expect(css).toContain('.admin-scrim { display: none; }');
    expect(phone).toContain('.admin .admin-nav.sb:popover-open .admin-scrim { display: block; position: fixed; inset: 0 0 0 min(280px, 85vw);');
  });

  it('gives the breadcrumb focus ring room inside the clipped lead', () => {
    expect(css.match(/\.admin \.tb-lead \{([^}]*)\}/)![1]).toContain('padding: var(--space-2); margin: calc(var(--space-2) * -1);');
  });

  it('shows in the phone drawer everything the collapsed rail hides', () => {
    ['.sb-context', '.sb-item .chev', '.sb-section-action', '.sb-section-link', '.sb-pin'].forEach((part) => {
      expect(phone).toContain('.admin .admin-nav.sb.collapsed ' + part);
    });
    expect(phone).toContain('.admin .admin-nav.sb.collapsed .sb-context { display: block; }');
    expect(phone).toContain('.sb.collapsed .sb-item { justify-content: flex-start; gap: 11px;'); // as in the expanded menu
    expect(phone).toContain('.admin .admin-nav.sb.collapsed .sb-body > .sb-section:first-child { padding-top: var(--space-2); }');
  });

  it('slides the drawer without a transform, so the scrim covers the page while it moves', () => {
    expect(phone).not.toContain('translateX');
    expect(phone).toContain('.admin .admin-nav.sb:popover-open { left: 0; }');
    expect(phone).toContain('@starting-style { .admin .admin-nav.sb:popover-open { left: -280px; } }');
    expect(phone).toContain('.admin .tb-crumbs-back { margin-left: 0; }');
  });

  it('moves the scrim edge along with the opening drawer, and not under reduced motion', () => {
    const scrim = '.admin .admin-nav.sb:popover-open .admin-scrim';
    expect(phone).toContain('background: transparent; transition: left var(--duration-base) var(--ease-standard); }');
    expect(phone).toContain(`@starting-style { ${scrim} { left: 0; } }`);
    expect(css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))).toContain(`${scrim} { transition: none; }`);
  });

  it('exports the prop types from the component module', () => {
    expect(read('src/react/AdminLayout/AdminLayout.tsx')).toContain("export type { AdminLayoutLabels, AdminLayoutProps } from './AdminLayout.d';");
  });

  it('uses no raw colour and is exported by both barrels', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b(?![-\w])|rgba?\(|hsl/i);
    expect(read('src/components/index.css')).toContain('./admin-layout.css');
    expect(read('src/react/index.ts')).toContain('./AdminLayout/AdminLayout');
  });

  it('preview markup wires every popover button and skip link to a real id', () => {
    const doc = new DOMParser().parseFromString(read('preview/admin-layout.html'), 'text/html');
    const shells = doc.querySelectorAll('.admin');
    expect(shells.length).toBe(5);
    shells.forEach((shell) => {
      const nav = shell.querySelector('nav[popover]')!;
      const scrim = nav.firstElementChild!;
      expect(scrim.matches('button.admin-scrim[type="button"][popovertargetaction="hide"][tabindex="-1"][aria-hidden="true"]')).toBe(true);
      expect(scrim.getAttribute('popovertarget')).toBe(nav.id);
      shell.querySelectorAll('[popovertarget]').forEach((b) => expect(b.getAttribute('popovertarget')).toBe(nav.id));
      expect(shell.querySelector('.admin-skip')!.getAttribute('href')).toBe('#' + shell.querySelector('main')!.id);
      expect(shell.querySelector('header .topbar')).toBeTruthy();
    });
  });
});
