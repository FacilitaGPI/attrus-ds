import * as React from 'react';

export interface AppTopbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Start of the bar: a <TopbarLead> breadcrumb (L-31). */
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

/** Collapse rule: 3 hides below 1180px, 2 below 760px, 1 only in the compact phone bar. None = never hides. */
export type TopbarPriority = 1 | 2 | 3;

export interface TopbarControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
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

export interface TopbarLiveProps {
  priority?: TopbarPriority;
  label?: React.ReactNode;
  /** Elapsed mono clock (e.g. "0:19"). */
  clock?: React.ReactNode;
}

export interface TopbarBellProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  priority?: TopbarPriority;
  /** Unread red dot. */
  badge?: boolean;
}

export interface TopbarAccountItem {
  key: string;
  /** Omit only for a separator-only entry ({ key, sep: true }). */
  label?: React.ReactNode;
  icon?: React.ReactNode;
  danger?: boolean;
  /** A hairline BEFORE this item. With no label, renders only the hairline. */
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
  /** Avatar + chevron only (.tb-account.is-compact). Automatic below 760px; pass to force it. */
  compact?: boolean;
  /** Language switch for phones (L-121): below 720px (or inside AppTopbar compact) it is the
      first item of this menu, with the code on the right, because TopbarLanguage leaves the bar
      there. Hidden on wider bars, where TopbarLanguage is visible. */
  language?: { code: React.ReactNode; label?: React.ReactNode; onClick?: () => void };
}

export declare const AppTopbar: React.FC<AppTopbarProps>;
export declare const TopbarControl: React.FC<TopbarControlProps>;
export declare const TopbarLive: React.FC<TopbarLiveProps>;
export declare const TopbarBell: React.FC<TopbarBellProps>;
export declare const TopbarAccount: React.FC<TopbarAccountProps>;
export default AppTopbar;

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
/** Breadcrumb lead: icon + page, or a multi-level trail with `items` (L-57). */
export declare const TopbarLead: React.FC<TopbarLeadProps>;
export interface TopbarLanguageProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { code: string; /** Accessible name. */ label: string; }
/** Language control: globe + code. */
export declare const TopbarLanguage: React.FC<TopbarLanguageProps>;
