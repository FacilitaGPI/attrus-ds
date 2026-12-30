import * as React from 'react';

export interface TabItem {
  /** Stable identity — also what onChange receives. */
  key: string;
  /** Label. Strings get the bold-width reservation (no reflow on select). */
  label: React.ReactNode;
  /** Optional count badge (.tab-count). */
  count?: number | string;
  /** Tone of the count (L-184): 'neutral' (default) keeps the grey/brand chip; 'warning' |
      'danger' | 'info' fill it with the feedback colour on every tab, active or not. Say why in
      the label or a Tooltip too: colour alone does not carry meaning. */
  countTone?: TabCountTone;
  /** Icon-only segment (`.tab.is-icon`, pill variant) — label becomes aria-label; pass the glyph here. */
  icon?: React.ReactNode;
  /** Before the label (L-126): an icon, a progress ring, a Flag — 16px, centred, decorative
      (aria-hidden). Unlike `icon`, the label stays. Put any state it shows in the label or count. */
  lead?: React.ReactNode;
  disabled?: boolean;
}

/** Count tone (L-184). */
export type TabCountTone = 'neutral' | 'warning' | 'danger' | 'info';

export type TabsVariant = 'underline' | 'pill';
export type TabsSize = 'sm' | 'md' | 'lg';
export type TabsLayout = 'auto' | 'block' | 'equal' | 'scroll';

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  items: TabItem[];
  /** Key of the selected tab (controlled). */
  value: string;
  onChange?: (key: string) => void;
  variant?: TabsVariant;
  size?: TabsSize;
  /** 'badge' (default) filled chip · 'inline' mono muted text on the label's line (.tabs.is-count-inline). */
  countStyle?: 'badge' | 'inline';
  layout?: TabsLayout;
  /** Sliding indicator (`.is-animated` + `.tab-indicator`), ON by default; false = static indicator. */
  animated?: boolean;
}

export declare const Tabs: React.FC<TabsProps>;
export default Tabs;
