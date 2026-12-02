import * as React from 'react';

export interface SidebarChildItem {
  key: string;
  label: React.ReactNode;
  count?: number | string;
  /** 1 (default) or 2 — a third menu level (L-51). Level-2 items follow their level-1 parent in the list. */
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
  /** Body composed from SidebarSection / SidebarItem / SidebarGroup / SidebarSubItem / SidebarPinned (L-50). Rendered after `sections`. */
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
  /** `glass` (.is-glass) for a rail over an image or gradient. */
  surface?: 'default' | 'glass';
  /** Phone drawer: off-canvas over a scrim, focus trapped, Esc / scrim close. Undefined = docked rail. */
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  /** Accessible name of the drawer. Default "Navigation". */
  drawerLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

/* ---------- Pieces (L-50…L-53). AppSidebar renders `sections` with these. ---------- */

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
/** One 36px menu row: icon, label, count or badge, optional pin. */
export declare const SidebarItem: React.FC<SidebarItemProps>;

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
/** Collapsible group: header row + chevron, children slot. */
export declare const SidebarGroup: React.FC<SidebarGroupProps>;

export interface SidebarSubItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  label: React.ReactNode;
  /** Right-aligned mono count. */
  count?: number | string;
  active?: boolean;
  /** 1 (default) or 2. Level 2 indents further and swaps the dot for a 1px vertical guide (L-51). */
  level?: 1 | 2;
}
/** Row inside a SidebarGroup. */
export declare const SidebarSubItem: React.FC<SidebarSubItemProps>;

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
/** Section label with an optional action, followed by its items. */
export declare const SidebarSection: React.FC<SidebarSectionProps>;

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
/** Pinned shortcuts (L-53): title + Edit; in edit mode, drag handle and × per row. */
export declare const SidebarPinned: React.FC<SidebarPinnedProps>;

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
/** Footer user block: avatar, name, role, optional logout. */
export declare const SidebarFoot: React.FC<SidebarFootProps>;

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
/** Context selector for the top of the rail (L-52): value + chips; opens a panel. Esc and outside click close. */
export declare const SidebarContextSelect: React.FC<SidebarContextSelectProps>;

export declare const AppSidebar: React.FC<AppSidebarProps>;
export default AppSidebar;
