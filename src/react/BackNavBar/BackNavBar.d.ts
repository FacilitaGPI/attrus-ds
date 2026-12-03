import * as React from 'react';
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

/** Trail of levels with chevrons; the last is the current page (L-57). */
export declare const Breadcrumb: React.FC<BreadcrumbProps>;
/** Page-level bar (L-57): Back button + Breadcrumb + optional actions; arrow-only and "…" on phones. */
export declare const BackNavBar: React.FC<BackNavBarProps>;
export default BackNavBar;
