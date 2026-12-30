import * as React from 'react';

/** L-452 · a legal link of the app footer. */
export interface AppFooterLink {
  label: React.ReactNode;
  href: string;
  /** Opens in a new tab (target="_blank", rel="noopener noreferrer") and says so to screen readers. */
  external?: boolean;
}

/** L-452 · `.app-footer` — note on the left, legal links on the right. */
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

export declare const AppFooter: React.FC<AppFooterProps>;
export default AppFooter;
