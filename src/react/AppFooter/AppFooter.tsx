import * as React from 'react';

/**
 * ATTRUS AppFooter — L-452 · typed wrapper over `.app-footer`
 * (components/app-footer.css): a note (copyright) on the left and the legal
 * links on the right, closing the scrolling content of an app page.
 */

export interface AppFooterLink {
  label: React.ReactNode;
  href: string;
  /** Opens in a new tab (target="_blank", rel="noopener noreferrer") and says so to screen readers. */
  external?: boolean;
}

export interface AppFooterProps extends React.HTMLAttributes<HTMLElement> {
  /** Left side, e.g. "© 2026 ATTRUS. All rights reserved." */
  note?: React.ReactNode;
  links?: AppFooterLink[];
  /** Name of the links' nav. Default "Legal". */
  linksLabel?: string;
  /** Read after an external link. Default "opens in a new tab". */
  externalLabel?: string;
  /** margin-top:auto — at the bottom of a short page inside a flex column. */
  end?: boolean;
}

export const AppFooter: React.FC<AppFooterProps> = ({
  note,
  links,
  linksLabel = 'Legal',
  externalLabel = 'opens in a new tab',
  end = false,
  className,
  children,
  ...rest
}) => (
  <footer className={['app-footer', end ? 'is-end' : '', className || ''].filter(Boolean).join(' ')} {...rest}>
    {note != null ? <span className="app-footer-note">{note}</span> : null}
    {children}
    {links && links.length ? (
      <nav className="app-footer-links" aria-label={linksLabel}>
        {links.map((link, i) => (
          <a
            key={i}
            className="app-footer-link"
            href={link.href}
            {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
          >
            {link.label}
            {link.external ? <span className="sr-only"> ({externalLabel})</span> : null}
          </a>
        ))}
      </nav>
    ) : null}
  </footer>
);

export default AppFooter;
